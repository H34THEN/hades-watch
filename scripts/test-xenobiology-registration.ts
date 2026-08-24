import { hashIdempotencyRequest } from "../src/lib/xenobiology/idempotency-hash";
import { parseIdentityEditorFields } from "../src/lib/xenobiology/identity-editor-schema";
import { computeIdentityFingerprint, IDENTITY_SCHEMA_V1, type IdentityEnvelopeV1 } from "../src/lib/xenobiology/fingerprint";

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

function testIdentityEditorParsing() {
  const fauna = parseIdentityEditorFields("fauna", {
    entityKey: "xen_test_species",
    bodyPlan: "bipedal",
    metabolism: "chemosynthetic",
    traits: ["segmented_exoskeleton", "bioluminescent"],
  });
  assert(fauna.ok, "fauna identity should parse");
  if (!fauna.ok) return;
  assert(fauna.identity.speciesKey === "xen_test_species", "speciesKey mapped");
  assert(Array.isArray(fauna.identity.traits), "traits preserved as array");

  const invalid = parseIdentityEditorFields("fauna", {
    entityKey: "Bad Key",
    bodyPlan: "bipedal",
    metabolism: "chemosynthetic",
  });
  assert(!invalid.ok, "invalid stable id rejected");
}

function computeSealedIdentity(entityType: "fauna", identity: Record<string, unknown>) {
  const envelope: IdentityEnvelopeV1 = {
    schema: IDENTITY_SCHEMA_V1,
    entityType,
    identity,
  };
  return computeIdentityFingerprint(envelope);
}

function testSealedIdentityDeterministic() {
  const sealed = computeSealedIdentity("fauna", {
    speciesKey: "xen_test_species",
    bodyPlan: "bipedal",
    metabolism: "chemosynthetic",
    traits: ["bioluminescent", "segmented_exoskeleton"],
  });
  assert(sealed.fullFingerprint.length === 64, "fingerprint length");
  assert(sealed.displayFingerprint.startsWith("XB1-"), "display code prefix");
  const again = computeSealedIdentity("fauna", {
    speciesKey: "xen_test_species",
    bodyPlan: "bipedal",
    metabolism: "chemosynthetic",
    traits: ["segmented_exoskeleton", "bioluminescent"],
  });
  assert(again.fullFingerprint === sealed.fullFingerprint, "unordered traits normalize consistently");
}

function testIdempotencyHash() {
  const a = hashIdempotencyRequest({ recordId: "r1", fullFingerprint: "abc", publication: { publicTitle: "T" } });
  const b = hashIdempotencyRequest({ recordId: "r1", fullFingerprint: "abc", publication: { publicTitle: "T" } });
  const c = hashIdempotencyRequest({ recordId: "r1", fullFingerprint: "abc", publication: { publicTitle: "Other" } });
  assert(a === b, "same request same hash");
  assert(a !== c, "different request different hash");
}

async function testConcurrentRegistration() {
  if (process.env.RUN_XENO_INTEGRATION !== "1") {
    console.log("SKIP: concurrent registration integration (set RUN_XENO_INTEGRATION=1)");
    return;
  }

  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { registerDiscovery } = await import("../src/lib/xenobiology/discovery/register-discovery");
  const { sealXenobiologyIdentity } = await import("../src/lib/xenobiology/seal-identity");

  const users = await createDisposableTestUsers(2);
  let fingerprint: string | null = null;

  try {
  const identityFields = {
    entityKey: `concurrency_${Date.now()}`,
    bodyPlan: "bipedal",
    metabolism: "chemosynthetic",
    traits: ["test_trait_a"],
  };

  const records = await Promise.all(
    users.slice(0, 2).map((user) =>
      prisma.xenobiologyRecord.create({
        data: {
          ownerId: user.id,
          entityType: "FAUNA",
          title: "Concurrency Test Record",
          fieldNotes: "PRIVATE NOTE MUST NOT LEAK",
          visibility: "PRIVATE",
          discoverySource: "WORKSHOP",
          recordState: "ACTIVE",
        },
      }),
    ),
  );

  for (const record of records) {
    await sealXenobiologyIdentity({
      userId: record.ownerId,
      recordId: record.id,
      identityFields,
    });
  }

  const sealed = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: records[0]!.id } });
  fingerprint = sealed.fullFingerprint!;

  const publication = {
    publicTitle: "Concurrency Public Title",
    publicSummary: "Public only",
    publicationConsent: true as const,
    attributionConsent: true as const,
  };

  assert(fingerprint !== null, "fingerprint required");

  const outcomes = await Promise.all(
    records.map((record, index) =>
      registerDiscovery({
        userId: record.ownerId,
        recordId: record.id,
        idempotencyKey: `concurrency-${Date.now()}-${index}`,
        fullFingerprint: fingerprint!,
        publication,
      }),
    ),
  );

  const statuses = new Set(outcomes.map((o) => o.status));
  assert(statuses.has("REGISTERED_BY_CALLER"), "one first registrant");
  assert(statuses.has("ALREADY_REGISTERED_BY_OTHER"), "one duplicate-other outcome");

  const registryCount = await prisma.xenobiologyRegistryEntry.count({
    where: { fullFingerprint: fingerprint },
  });
  const claimCount = await prisma.xenobiologyDiscoveryClaim.count({
    where: { registryEntry: { fullFingerprint: fingerprint } },
  });
  assert(registryCount === 1, "exactly one registry entry");
  assert(claimCount === 1, "exactly one discovery claim");

  console.log("PASS: concurrent registration integration");
  } finally {
    if (fingerprint) {
      await prisma.xenobiologyPublication.deleteMany({
        where: { registryEntry: { fullFingerprint: fingerprint } },
      });
      await prisma.xenobiologyDiscoveryClaim.deleteMany({
        where: { registryEntry: { fullFingerprint: fingerprint } },
      });
      await prisma.xenobiologyRegistryEntry.deleteMany({ where: { fullFingerprint: fingerprint } });
    }
    await cleanupDisposableTestUsers(users.map((u) => u.id));
  }
}

async function main() {
  testIdentityEditorParsing();
  testSealedIdentityDeterministic();
  testIdempotencyHash();
  await testConcurrentRegistration();
  console.log("PASS: xenobiology registration unit checks");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
