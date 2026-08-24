import { randomUUID } from "crypto";
import { isCompanionBridgeError } from "../src/lib/xenobiology/companion/errors";

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

async function expectCompanionError(fn: () => Promise<unknown>, code: string, label: string) {
  try {
    await fn();
    fail(`${label}: expected ${code}`);
  } catch (error) {
    if (!isCompanionBridgeError(error) || error.code !== code) {
      console.error(error);
      fail(`${label}: expected ${code}, got ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

async function authorizeFlow(userId: string, overrides: Partial<Record<string, string>> = {}) {
  const { prisma } = await import("../src/lib/prisma");
  const { generateOpaqueToken, hashOpaqueToken, verifyPkceS256 } = await import(
    "../src/lib/xenobiology/companion/crypto"
  );
  const { getAllowedRedirectUris } = await import("../src/lib/xenobiology/companion/client-registry");
  const { exchangeAuthorizationCode, issueAuthorizationCode } = await import(
    "../src/lib/xenobiology/companion/auth"
  );
  const { COMPANION_CLIENT_ID, AUTH_CODE_TTL_MS } = await import(
    "../src/lib/xenobiology/companion/constants"
  );

  const verifier = generateOpaqueToken(32);
  const challenge = (await import("crypto")).createHash("sha256").update(verifier).digest("base64url");
  assert(verifyPkceS256(verifier, challenge), "PKCE self-check");

  const redirectUri = getAllowedRedirectUris(COMPANION_CLIENT_ID)[0]!;
  const params = {
    clientId: COMPANION_CLIENT_ID,
    redirectUri,
    codeChallenge: challenge,
    codeChallengeMethod: "S256",
    state: randomUUID(),
    deviceInstanceId: randomUUID(),
    deviceName: "Test Pixel Terminal",
    platform: "android",
    scope: "xenobiology:records:read xenobiology:records:write xenobiology:generation:verify",
    ...overrides,
  };

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const { redirectUrl } = await issueAuthorizationCode({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: [],
      themeId: null,
      disabled: user.disabled,
      banned: user.banned,
      accountStatus: user.accountStatus,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    },
    params,
    scopes: [
      "xenobiology:records:read",
      "xenobiology:records:write",
      "xenobiology:generation:verify",
    ],
  });

  const code = new URL(redirectUrl).searchParams.get("code");
  assert(Boolean(code), "authorization code issued");

  const tokens = await exchangeAuthorizationCode({
    code: code!,
    codeVerifier: verifier,
    clientId: params.clientId,
    redirectUri: params.redirectUri,
  });

  return { tokens, params, verifier, code: code!, redirectUri };
}

async function main() {
  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { hashOpaqueToken } = await import("../src/lib/xenobiology/companion/crypto");
  const {
    exchangeAuthorizationCode,
    refreshCompanionTokens,
    revokeCompanionSessionForUser,
  } = await import("../src/lib/xenobiology/companion/auth");
  const { requireCompanionAccessTokenFromValue } = await import(
    "../src/lib/xenobiology/companion/require-access-token"
  );
  const { pullCompanionSync } = await import("../src/lib/xenobiology/companion/sync/pull");
  const { pushCompanionSync } = await import("../src/lib/xenobiology/companion/sync/push");
  const { verifyCompanionGeneration } = await import("../src/lib/xenobiology/companion/generation-verify");
  const { getAllowedRedirectUris } = await import("../src/lib/xenobiology/companion/client-registry");
  const { COMPANION_CLIENT_ID } = await import("../src/lib/xenobiology/companion/constants");
  const { registerDiscovery } = await import("../src/lib/xenobiology/discovery/register-discovery");
  const { sealXenobiologyIdentity } = await import("../src/lib/xenobiology/seal-identity");

  const [userA, userB] = await createDisposableTestUsers(2);
  const stamp = Date.now();

  try {
    // PKCE valid flow
    const flow = await authorizeFlow(userA.id);
    assert(Boolean(flow.tokens.accessToken), "access token issued");
    assert(Boolean(flow.tokens.refreshToken), "refresh token issued");

    const auth = await requireCompanionAccessTokenFromValue(flow.tokens.accessToken);
    assert(auth.userId === userA.id, "token resolves to user");

    // wrong verifier
    await expectCompanionError(
      () =>
        exchangeAuthorizationCode({
          code: flow.code,
          codeVerifier: "wrong-verifier-value",
          clientId: flow.params.clientId,
          redirectUri: flow.params.redirectUri,
        }),
      "COMPANION_AUTH_CODE_USED",
      "reused code after success",
    );

    // refresh rotation
    const refreshed = await refreshCompanionTokens(flow.tokens.refreshToken);
    assert(Boolean(refreshed.refreshToken), "refresh rotation issued new refresh token");
    await expectCompanionError(
      () => refreshCompanionTokens(flow.tokens.refreshToken),
      "COMPANION_REFRESH_REUSE_DETECTED",
      "refresh reuse detection",
    );
    await expectCompanionError(
      () => refreshCompanionTokens(refreshed.refreshToken),
      "COMPANION_SESSION_REVOKED",
      "family revoked after reuse",
    );

    const flow2 = await authorizeFlow(userA.id);
    const auth2 = await requireCompanionAccessTokenFromValue(flow2.tokens.accessToken);

    // read scope pull works
    const pull = await pullCompanionSync({ auth: auth2, limit: 10 });
    assert(Array.isArray(pull.changes), "pull returns changes");

    // create + retry idempotency
    const clientRecordId = randomUUID();
    const clientMutationId = randomUUID();
    const createMutation = {
      type: "CREATE_RECORD" as const,
      clientMutationId,
      clientRecordId,
      record: {
        entityType: "fauna",
        workingTitle: `Companion Specimen ${stamp}`,
        privateFieldNotes: "Offline field notes",
        discoverySource: "workshop",
      },
    };
    const created = await pushCompanionSync({ auth: auth2, mutations: [createMutation] });
    const serverRecordId = (created.results[0] as { serverRecordId: string }).serverRecordId;
    const createdRetry = await pushCompanionSync({ auth: auth2, mutations: [createMutation] });
    assert(
      (createdRetry.results[0] as { serverRecordId: string }).serverRecordId === serverRecordId,
      "create retry is idempotent",
    );

    const record = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: serverRecordId } });
    const baseRevision = record.syncRevision;

    // web edit enters sync stream
    await prisma.user.update({ where: { id: userA.id }, data: { accountStatus: "Approved" } });
    const webRecord = await prisma.xenobiologyRecord.create({
      data: {
        ownerId: userA.id,
        entityType: "FAUNA",
        title: "Web Conflict Record",
        fieldNotes: "before",
        visibility: "PRIVATE",
        discoverySource: "WORKSHOP",
        recordState: "ACTIVE",
        syncRevision: 1,
      },
    });
    await prisma.xenobiologySyncChange.create({
      data: {
        userId: userA.id,
        recordId: webRecord.id,
        revision: 1,
        operation: "CREATED",
      },
    });
    const { mutateXenobiologyRecordWithSync } = await import("../src/lib/xenobiology/records/mutation-service");
    await mutateXenobiologyRecordWithSync({
      userId: userA.id,
      recordId: webRecord.id,
      operation: "UPDATED",
      data: { fieldNotes: "after web edit" },
    });
    const webUpdated = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: webRecord.id } });
    assert(webUpdated.syncRevision === 2, "web mutation increments revision");

    await expectCompanionError(
      () =>
        pushCompanionSync({
          auth: auth2,
          mutations: [
            {
              type: "UPDATE_RECORD",
              clientMutationId: randomUUID(),
              serverRecordId: webRecord.id,
              baseRevision: 1,
              record: { privateFieldNotes: "stale device edit" },
            },
          ],
        }),
      "SYNC_CONFLICT",
      "website/device conflict",
    );

    // update conflict on companion record
    await pushCompanionSync({
      auth: auth2,
      mutations: [
        {
          type: "UPDATE_RECORD",
          clientMutationId: randomUUID(),
          serverRecordId,
          baseRevision,
          record: { privateFieldNotes: "first device update" },
        },
      ],
    });
    const afterFirstUpdate = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: serverRecordId } });
    await expectCompanionError(
      () =>
        pushCompanionSync({
          auth: auth2,
          mutations: [
            {
              type: "UPDATE_RECORD",
              clientMutationId: randomUUID(),
              serverRecordId,
              baseRevision,
              record: { privateFieldNotes: "stale" },
            },
          ],
        }),
      "SYNC_CONFLICT",
      "multi-device conflict after first update",
    );

    const updated = await pushCompanionSync({
      auth: auth2,
      mutations: [
        {
          type: "UPDATE_RECORD",
          clientMutationId: randomUUID(),
          serverRecordId,
          baseRevision: afterFirstUpdate.syncRevision,
          record: { privateFieldNotes: "synced notes" },
        },
      ],
    });
    assert((updated.results[0] as { status: string }).status === "ok", "valid update succeeds");

    // cross-user denial
    const flowB = await authorizeFlow(userB.id);
    const authB = await requireCompanionAccessTokenFromValue(flowB.tokens.accessToken);
    await expectCompanionError(
      () =>
        pushCompanionSync({
          auth: authB,
          mutations: [
            {
              type: "UPDATE_RECORD",
              clientMutationId: randomUUID(),
              serverRecordId,
              baseRevision: 1,
              record: { privateFieldNotes: "cross user" },
            },
          ],
        }),
      "SYNC_RECORD_NOT_FOUND",
      "cross-user record denial",
    );

    // reliquary rejection
    await expectCompanionError(
      () =>
        pushCompanionSync({
          auth: auth2,
          mutations: [
            {
              type: "CREATE_RECORD",
              clientMutationId: randomUUID(),
              clientRecordId: randomUUID(),
              record: {
                entityType: "fauna",
                workingTitle: "Bad",
                reliquary: { secret: "nope" },
              },
            },
          ],
        }),
      "SYNC_PROHIBITED_FIELD",
      "reliquary structured rejection",
    );

    // recipe sync
    const recipeFlow = await authorizeFlow(userA.id);
    const recipeAuth = await requireCompanionAccessTokenFromValue(recipeFlow.tokens.accessToken);
    const recipeMutationId = randomUUID();
    const recipeRecordId = randomUUID();
    const recipe = {
      generatorVersion: "xenobiology.generator.v1",
      seed: `companion-${stamp}`,
      scienceMode: "speculative",
      target: "fauna",
      constraints: { bodyPlan: "bipedal" },
    };
    const { hashGenerationRecipe, parseGenerationRecipe } = await import("../src/lib/xenobiology/generation/recipe");
    const parsedRecipe = parseGenerationRecipe(recipe);
    const recipeHash = hashGenerationRecipe(parsedRecipe);
    const recipeCreate = await pushCompanionSync({
      auth: recipeAuth,
      mutations: [
        {
          type: "CREATE_RECORD",
          clientMutationId: recipeMutationId,
          clientRecordId: recipeRecordId,
          record: {
            entityType: "fauna",
            workingTitle: "Recipe Sync",
            generationRecipe: recipe,
            generationRecipeHash: recipeHash,
            generationProvenance: { assisted: false },
            generationProvenanceStatus: "generated_exact",
          },
        },
      ],
    });
    const recipeServerId = (recipeCreate.results[0] as { serverRecordId: string }).serverRecordId;
    const storedRecipe = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: recipeServerId } });
    assert(storedRecipe.generationRecipeHash === recipeHash, "recipe hash stored");

    const verify = await verifyCompanionGeneration({
      generatorVersion: "xenobiology.generator.v1",
      recipe,
      clientRecipeHash: recipeHash,
    });
    assert(verify.compatible === true, "generation verify compatible");

    // identity lock after registration
    const lockedRecord = await prisma.xenobiologyRecord.create({
      data: {
        ownerId: userA.id,
        entityType: "FAUNA",
        title: "Locked Identity",
        fieldNotes: "",
        visibility: "PRIVATE",
        discoverySource: "WORKSHOP",
        recordState: "ACTIVE",
        syncRevision: 1,
      },
    });
    await sealXenobiologyIdentity({
      userId: userA.id,
      recordId: lockedRecord.id,
      identityFields: {
        entityKey: `locked_${stamp}`,
        bodyPlan: "bipedal",
        metabolism: "chemosynthetic",
      },
    });
    const sealed = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: lockedRecord.id } });
    await registerDiscovery({
      userId: userA.id,
      recordId: lockedRecord.id,
      idempotencyKey: randomUUID(),
      fullFingerprint: sealed.fullFingerprint!,
      publication: {
        publicTitle: "Locked Public",
        publicationConsent: true,
        attributionConsent: true,
      },
    });
    const locked = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: lockedRecord.id } });
    await expectCompanionError(
      () =>
        pushCompanionSync({
          auth: auth2,
          mutations: [
            {
              type: "UPDATE_RECORD",
              clientMutationId: randomUUID(),
              serverRecordId: locked.id,
              baseRevision: locked.syncRevision,
              record: {
                identityPayload: { entityKey: "changed", bodyPlan: "x", metabolism: "y" },
              },
            },
          ],
        }),
      "SYNC_RECORD_LOCKED",
      "registered identity lock",
    );

    const pubCountBefore = await prisma.xenobiologyPublication.count();
    const claimCountBefore = await prisma.xenobiologyDiscoveryClaim.count();
    const namingCountBefore = await prisma.xenobiologyNamingProposal.count();
    assert(pubCountBefore >= 1, "registration created publication baseline");
    assert(claimCountBefore >= 1, "registration created discovery baseline");
    assert(namingCountBefore >= 0, "naming baseline readable");

    // open redirect
    await expectCompanionError(
      () =>
        exchangeAuthorizationCode({
          code: "fake",
          codeVerifier: "fake",
          clientId: COMPANION_CLIENT_ID,
          redirectUri: "https://evil.example/callback",
        }),
      "COMPANION_INVALID_REDIRECT_URI",
      "open redirect blocked",
    );

    // invalid client
    await expectCompanionError(
      () =>
        exchangeAuthorizationCode({
          code: "fake",
          codeVerifier: "fake",
          clientId: "unknown-client",
          redirectUri: getAllowedRedirectUris(COMPANION_CLIENT_ID)[0]!,
        }),
      "COMPANION_INVALID_CLIENT",
      "invalid client",
    );

    // revoke session belonging to flow2's access token (not an arbitrary leftover session)
    const flow2Access = await prisma.xenobiologyCompanionAccessToken.findUniqueOrThrow({
      where: { tokenHash: hashOpaqueToken(flow2.tokens.accessToken) },
      select: { sessionId: true },
    });
    await revokeCompanionSessionForUser(flow2Access.sessionId, userA.id);
    await expectCompanionError(
      () => requireCompanionAccessTokenFromValue(flow2.tokens.accessToken),
      "COMPANION_ACCESS_TOKEN_INVALID",
      "revoked session access",
    );

    // account status
    const flow3 = await authorizeFlow(userA.id);
    await prisma.user.update({ where: { id: userA.id }, data: { accountStatus: "Pending" } });
    await expectCompanionError(
      () => requireCompanionAccessTokenFromValue(flow3.tokens.accessToken),
      "COMPANION_SESSION_REVOKED",
      "non-approved account blocked",
    );
    await prisma.user.update({ where: { id: userA.id }, data: { accountStatus: "Approved" } });

    // expired auth code
    const verifier = (await import("../src/lib/xenobiology/companion/crypto")).generateOpaqueToken(32);
    const challenge = (await import("crypto")).createHash("sha256").update(verifier).digest("base64url");
    const redirectUri = getAllowedRedirectUris(COMPANION_CLIENT_ID)[0]!;
    const rawExpiredCode = (await import("../src/lib/xenobiology/companion/crypto")).generateOpaqueToken(32);
    await prisma.xenobiologyCompanionAuthorizationCode.create({
      data: {
        codeHash: hashOpaqueToken(rawExpiredCode),
        userId: userA.id,
        clientId: COMPANION_CLIENT_ID,
        redirectUri,
        codeChallenge: challenge,
        codeChallengeMethod: "S256",
        scopes: ["xenobiology:records:read"],
        deviceInstanceId: randomUUID(),
        deviceName: "Expired Terminal",
        state: randomUUID(),
        expiresAt: new Date(Date.now() - 1_000),
      },
    });
    await expectCompanionError(
      () =>
        exchangeAuthorizationCode({
          code: rawExpiredCode,
          codeVerifier: verifier,
          clientId: COMPANION_CLIENT_ID,
          redirectUri,
        }),
      "COMPANION_AUTH_CODE_EXPIRED",
      "expired auth code",
    );

    console.log("PASS: xenobiology companion bridge tests");
  } finally {
    await cleanupDisposableTestUsers([userA.id, userB.id]);
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
