import { randomUUID } from "crypto";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { isApprovedUser, type SessionUser } from "@/lib/auth/session";
import {
  ACCESS_TOKEN_TTL_MS,
  AUTH_CODE_TTL_MS,
  MAX_CODE_CHALLENGE_LENGTH,
  MAX_DEVICE_NAME_LENGTH,
  MAX_PKCE_VERIFIER_LENGTH,
  MAX_STATE_LENGTH,
  REFRESH_TOKEN_TTL_MS,
} from "@/lib/xenobiology/companion/constants";
import { getCompanionClient, isAllowedRedirectUri } from "@/lib/xenobiology/companion/client-registry";
import {
  generateOpaqueToken,
  hashOpaqueToken,
  verifyPkceS256,
} from "@/lib/xenobiology/companion/crypto";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";
import type { CompanionScope } from "@/lib/xenobiology/companion/scopes";
import { parseRequestedScopes } from "@/lib/xenobiology/companion/scopes";

export type AuthorizationRequestParams = {
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  codeChallengeMethod: string;
  state: string;
  scope?: string;
  deviceInstanceId: string;
  deviceName: string;
  platform?: string;
};

export function validateAuthorizationRequest(params: AuthorizationRequestParams): CompanionScope[] {
  const client = getCompanionClient(params.clientId);
  if (!client) {
    throw new CompanionBridgeError("COMPANION_INVALID_CLIENT", "Unknown companion client.", 400);
  }
  if (!isAllowedRedirectUri(params.clientId, params.redirectUri)) {
    throw new CompanionBridgeError("COMPANION_INVALID_REDIRECT_URI", "Invalid redirect URI.", 400);
  }
  if (!params.codeChallenge?.trim() || params.codeChallenge.length > MAX_CODE_CHALLENGE_LENGTH) {
    throw new CompanionBridgeError("COMPANION_PKCE_REQUIRED", "PKCE code challenge is required.", 400);
  }
  if (params.codeChallengeMethod !== "S256") {
    throw new CompanionBridgeError("COMPANION_PKCE_REQUIRED", "Only S256 PKCE is supported.", 400);
  }
  if (!params.state?.trim() || params.state.length > MAX_STATE_LENGTH) {
    throw new CompanionBridgeError("COMPANION_AUTH_CODE_INVALID", "Invalid authorization state.", 400);
  }
  if (!params.deviceInstanceId?.trim()) {
    throw new CompanionBridgeError("COMPANION_AUTH_CODE_INVALID", "Device instance ID is required.", 400);
  }
  const scopes = parseRequestedScopes(params.scope);
  if (!scopes) {
    throw new CompanionBridgeError("COMPANION_INVALID_SCOPE", "Invalid companion scope.", 400);
  }
  return scopes;
}

function sanitizeDeviceName(name: string): string {
  return name.trim().slice(0, MAX_DEVICE_NAME_LENGTH) || "Companion Field Terminal";
}

export async function issueAuthorizationCode(input: {
  user: SessionUser;
  params: AuthorizationRequestParams;
  scopes: CompanionScope[];
}): Promise<{ redirectUrl: string }> {
  if (!isApprovedUser(input.user)) {
    throw new CompanionBridgeError("COMPANION_SESSION_REVOKED", "Account is not approved.", 403);
  }

  const rawCode = generateOpaqueToken(32);
  const codeHash = hashOpaqueToken(rawCode);
  const expiresAt = new Date(Date.now() + AUTH_CODE_TTL_MS);

  await prisma.xenobiologyCompanionAuthorizationCode.create({
    data: {
      codeHash,
      userId: input.user.id,
      clientId: input.params.clientId,
      redirectUri: input.params.redirectUri,
      codeChallenge: input.params.codeChallenge,
      codeChallengeMethod: "S256",
      scopes: [...input.scopes],
      deviceInstanceId: input.params.deviceInstanceId.trim(),
      deviceName: sanitizeDeviceName(input.params.deviceName),
      platform: input.params.platform?.trim() || null,
      state: input.params.state,
      expiresAt,
    },
  });

  await writeAuditLog({
    action: "xenobiology.companion.authorized",
    actorId: input.user.id,
    metadata: {
      clientId: input.params.clientId,
      scopes: input.scopes,
      deviceInstanceId: input.params.deviceInstanceId,
      result: "authorized",
    },
  });

  const redirect = new URL(input.params.redirectUri);
  redirect.searchParams.set("code", rawCode);
  redirect.searchParams.set("state", input.params.state);
  return { redirectUrl: redirect.toString() };
}

export async function exchangeAuthorizationCode(input: {
  code: string;
  codeVerifier: string;
  clientId: string;
  redirectUri: string;
}) {
  if (!input.code?.trim() || !input.codeVerifier?.trim()) {
    throw new CompanionBridgeError("COMPANION_AUTH_CODE_INVALID", "Invalid authorization code.", 400);
  }
  if (input.codeVerifier.length > MAX_PKCE_VERIFIER_LENGTH) {
    throw new CompanionBridgeError("COMPANION_PKCE_MISMATCH", "Invalid PKCE verifier.", 400);
  }
  const client = getCompanionClient(input.clientId);
  if (!client) {
    throw new CompanionBridgeError("COMPANION_INVALID_CLIENT", "Unknown companion client.", 400);
  }
  if (!isAllowedRedirectUri(input.clientId, input.redirectUri)) {
    throw new CompanionBridgeError("COMPANION_INVALID_REDIRECT_URI", "Invalid redirect URI.", 400);
  }

  const codeHash = hashOpaqueToken(input.code.trim());
  const authCode = await prisma.xenobiologyCompanionAuthorizationCode.findUnique({
    where: { codeHash },
    include: { user: true },
  });

  if (!authCode) {
    throw new CompanionBridgeError("COMPANION_AUTH_CODE_INVALID", "Invalid authorization code.", 400);
  }
  if (authCode.consumedAt) {
    throw new CompanionBridgeError("COMPANION_AUTH_CODE_USED", "Authorization code already used.", 400);
  }
  if (authCode.expiresAt.getTime() <= Date.now()) {
    throw new CompanionBridgeError("COMPANION_AUTH_CODE_EXPIRED", "Authorization code expired.", 400);
  }
  if (
    authCode.clientId !== input.clientId ||
    authCode.redirectUri !== input.redirectUri ||
    !verifyPkceS256(input.codeVerifier, authCode.codeChallenge)
  ) {
    throw new CompanionBridgeError("COMPANION_PKCE_MISMATCH", "PKCE verification failed.", 400);
  }
  if (authCode.user.disabled || authCode.user.banned || authCode.user.accountStatus !== "Approved") {
    throw new CompanionBridgeError("COMPANION_SESSION_REVOKED", "Account is not approved.", 403);
  }

  const now = new Date();
  const refreshFamilyId = randomUUID();
  const session = await prisma.$transaction(async (tx) => {
    await tx.xenobiologyCompanionAuthorizationCode.update({
      where: { id: authCode.id },
      data: { consumedAt: now },
    });

    return tx.xenobiologyCompanionSession.upsert({
      where: {
        userId_clientId_deviceInstanceId: {
          userId: authCode.userId,
          clientId: authCode.clientId,
          deviceInstanceId: authCode.deviceInstanceId,
        },
      },
      create: {
        userId: authCode.userId,
        clientId: authCode.clientId,
        deviceInstanceId: authCode.deviceInstanceId,
        deviceName: authCode.deviceName,
        platform: authCode.platform,
        scopes: authCode.scopes,
        refreshFamilyId,
        lastUsedAt: now,
      },
      update: {
        deviceName: authCode.deviceName,
        platform: authCode.platform,
        scopes: authCode.scopes,
        refreshFamilyId,
        revokedAt: null,
        revocationReason: null,
        lastUsedAt: now,
      },
    });
  });

  return issueTokenPair(session.id, authCode.scopes as CompanionScope[]);
}

async function issueTokenPair(sessionId: string, scopes: CompanionScope[]) {
  const accessRaw = generateOpaqueToken(32);
  const refreshRaw = generateOpaqueToken(48);
  const now = Date.now();

  await prisma.$transaction(async (tx) => {
    await tx.xenobiologyCompanionAccessToken.create({
      data: {
        tokenHash: hashOpaqueToken(accessRaw),
        sessionId,
        scopes,
        expiresAt: new Date(now + ACCESS_TOKEN_TTL_MS),
      },
    });
    await tx.xenobiologyCompanionRefreshToken.create({
      data: {
        tokenHash: hashOpaqueToken(refreshRaw),
        sessionId,
        familyId: (await tx.xenobiologyCompanionSession.findUniqueOrThrow({ where: { id: sessionId } }))
          .refreshFamilyId,
        expiresAt: new Date(now + REFRESH_TOKEN_TTL_MS),
      },
    });
    await tx.xenobiologyCompanionSession.update({
      where: { id: sessionId },
      data: { lastUsedAt: new Date(now) },
    });
  });

  return {
    tokenType: "Bearer" as const,
    accessToken: accessRaw,
    expiresIn: Math.floor(ACCESS_TOKEN_TTL_MS / 1000),
    refreshToken: refreshRaw,
    scope: scopes.join(" "),
  };
}

export async function refreshCompanionTokens(refreshToken: string) {
  if (!refreshToken?.trim()) {
    throw new CompanionBridgeError("COMPANION_REFRESH_TOKEN_INVALID", "Invalid refresh token.", 401);
  }

  const tokenHash = hashOpaqueToken(refreshToken.trim());
  const stored = await prisma.xenobiologyCompanionRefreshToken.findUnique({
    where: { tokenHash },
    include: {
      session: { include: { user: true } },
    },
  });

  if (!stored) {
    throw new CompanionBridgeError("COMPANION_REFRESH_TOKEN_INVALID", "Invalid refresh token.", 401);
  }
  if (stored.revokedAt || stored.session.revokedAt) {
    throw new CompanionBridgeError("COMPANION_SESSION_REVOKED", "Companion session revoked.", 401);
  }
  if (stored.expiresAt.getTime() <= Date.now()) {
    throw new CompanionBridgeError("COMPANION_REFRESH_TOKEN_EXPIRED", "Refresh token expired.", 401);
  }

  if (stored.consumedAt) {
    await revokeCompanionSession(stored.sessionId, "refresh_reuse_detected");
    await writeAuditLog({
      action: "xenobiology.companion.refresh_reuse_detected",
      actorId: stored.session.userId,
      metadata: {
        sessionId: stored.sessionId,
        clientId: stored.session.clientId,
        result: "session_revoked",
      },
    });
    throw new CompanionBridgeError(
      "COMPANION_REFRESH_REUSE_DETECTED",
      "Refresh token reuse detected. Reauthorization required.",
      401,
    );
  }

  const user = stored.session.user;
  if (user.disabled || user.banned || user.accountStatus !== "Approved") {
    throw new CompanionBridgeError("COMPANION_SESSION_REVOKED", "Account is not approved.", 403);
  }

  const now = new Date();
  await prisma.xenobiologyCompanionRefreshToken.update({
    where: { id: stored.id },
    data: { consumedAt: now },
  });

  const accessRaw = generateOpaqueToken(32);
  const refreshRaw = generateOpaqueToken(48);

  await prisma.$transaction(async (tx) => {
    await tx.xenobiologyCompanionAccessToken.updateMany({
      where: { sessionId: stored.sessionId, revokedAt: null },
      data: { revokedAt: now },
    });
    await tx.xenobiologyCompanionAccessToken.create({
      data: {
        tokenHash: hashOpaqueToken(accessRaw),
        sessionId: stored.sessionId,
        scopes: stored.session.scopes,
        expiresAt: new Date(now.getTime() + ACCESS_TOKEN_TTL_MS),
      },
    });
    await tx.xenobiologyCompanionRefreshToken.create({
      data: {
        tokenHash: hashOpaqueToken(refreshRaw),
        sessionId: stored.sessionId,
        familyId: stored.familyId,
        parentTokenId: stored.id,
        expiresAt: new Date(now.getTime() + REFRESH_TOKEN_TTL_MS),
      },
    });
    await tx.xenobiologyCompanionSession.update({
      where: { id: stored.sessionId },
      data: { lastUsedAt: now },
    });
  });

  await writeAuditLog({
    action: "xenobiology.companion.token_refreshed",
    actorId: stored.session.userId,
    metadata: {
      sessionId: stored.sessionId,
      clientId: stored.session.clientId,
      result: "refreshed",
    },
  });

  return {
    tokenType: "Bearer" as const,
    accessToken: accessRaw,
    expiresIn: Math.floor(ACCESS_TOKEN_TTL_MS / 1000),
    refreshToken: refreshRaw,
    scope: stored.session.scopes.join(" "),
  };
}

export async function revokeCompanionSession(sessionId: string, reason = "revoked") {
  const now = new Date();
  await prisma.$transaction(async (tx) => {
    await tx.xenobiologyCompanionSession.update({
      where: { id: sessionId },
      data: { revokedAt: now, revocationReason: reason },
    });
    await tx.xenobiologyCompanionAccessToken.updateMany({
      where: { sessionId, revokedAt: null },
      data: { revokedAt: now },
    });
    await tx.xenobiologyCompanionRefreshToken.updateMany({
      where: { sessionId, revokedAt: null },
      data: { revokedAt: now },
    });
  });
}

export async function revokeCompanionSessionForUser(sessionId: string, userId: string) {
  const session = await prisma.xenobiologyCompanionSession.findFirst({
    where: { id: sessionId, userId },
  });
  if (!session) return false;
  await revokeCompanionSession(sessionId, "user_revoked");
  await writeAuditLog({
    action: "xenobiology.companion.revoked",
    actorId: userId,
    metadata: {
      sessionId,
      clientId: session.clientId,
      result: "revoked",
    },
  });
  return true;
}

export async function listCompanionSessions(userId: string) {
  return prisma.xenobiologyCompanionSession.findMany({
    where: { userId },
    orderBy: { lastUsedAt: "desc" },
  });
}

export async function cleanupExpiredCompanionArtifacts() {
  const now = new Date();
  await prisma.xenobiologyCompanionAuthorizationCode.deleteMany({
    where: { expiresAt: { lt: now } },
  });
  await prisma.xenobiologySyncMutationReceipt.deleteMany({
    where: { expiresAt: { lt: now } },
  });
}
