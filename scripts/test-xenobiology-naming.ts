import { normalizeNameForComparison } from "../src/lib/xenobiology/naming/normalize-name";
import { namingProposalInputSchema } from "../src/lib/xenobiology/naming/validation";

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

function testNameNormalization() {
  assert(normalizeNameForComparison("  Crystal   Moth  ") === "crystal moth", "collapse whitespace");
  assert(normalizeNameForComparison("Café") === "café", "preserve unicode");
}

function testNamingValidation() {
  const ok = namingProposalInputSchema.safeParse({
    commonName: "Crystal Moth",
    scientificName: "Lumen papilio",
    pronunciation: "KRIS-tal moth",
  });
  assert(ok.success, "valid naming proposal");

  const bad = namingProposalInputSchema.safeParse({ commonName: "A" });
  assert(!bad.success, "reject too-short common name");
}

async function testFingerprintInvariance() {
  if (process.env.RUN_XENO_INTEGRATION !== "1") {
    console.log("SKIP: fingerprint/name invariance integration");
    return;
  }

  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { sealXenobiologyIdentity } = await import("../src/lib/xenobiology/seal-identity");
  const { registerDiscovery } = await import("../src/lib/xenobiology/discovery/register-discovery");
  const { submitNamingProposal } = await import("../src/lib/xenobiology/naming/submit-proposal");
  const { approveNamingProposal } = await import("../src/lib/xenobiology/naming/moderate-proposal");

  const users = await createDisposableTestUsers(2);
  const userId = users[0]!.id;
  const modRole = await prisma.role.findUnique({ where: { name: "Moderator" } });
  if (modRole) {
    await prisma.userRole.create({
      data: { userId: users[1]!.id, roleId: modRole.id },
    });
  }
  const moderatorId = users[1]!.id;

  try {
    const record = await prisma.xenobiologyRecord.create({
      data: {
        ownerId: userId,
        entityType: "FAUNA",
        title: "Naming Test",
        visibility: "PRIVATE",
        discoverySource: "WORKSHOP",
        recordState: "ACTIVE",
      },
    });

    await sealXenobiologyIdentity({
      userId,
      recordId: record.id,
      identityFields: {
        entityKey: `naming_${Date.now()}`,
        bodyPlan: "bipedal",
        metabolism: "chemosynthetic",
        traits: ["test_trait"],
      },
    });

    const updated = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: record.id } });
    const fingerprintBefore = updated.fullFingerprint!;

    await registerDiscovery({
      userId,
      recordId: record.id,
      idempotencyKey: `naming-test-${Date.now()}`,
      fullFingerprint: fingerprintBefore,
      publication: {
        publicTitle: "Observation Alpha",
        publicationConsent: true,
        attributionConsent: true,
      },
    });

    const registered = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: record.id } });
    const registryEntryId = registered.registryEntryId!;

    const proposalA = await submitNamingProposal({
      userId,
      registryEntryId,
      proposal: { commonName: "Name A" },
    });

    const mod = modRole ? { id: moderatorId } : null;
    if (!mod) {
      console.log("SKIP: Moderator role unavailable for approval integration");
      return;
    }

    await approveNamingProposal({ moderatorId: mod.id, proposalId: proposalA.proposal.id });
    const afterA = await prisma.xenobiologyRegistryEntry.findUniqueOrThrow({
      where: { id: registryEntryId },
    });
    assert(afterA.fullFingerprint === fingerprintBefore, "fingerprint unchanged after name A");

    const proposalB = await submitNamingProposal({
      userId,
      registryEntryId,
      proposal: { commonName: "Name B" },
    });
    await approveNamingProposal({ moderatorId: mod.id, proposalId: proposalB.proposal.id });
    const afterB = await prisma.xenobiologyRegistryEntry.findUniqueOrThrow({
      where: { id: registryEntryId },
    });
    assert(afterB.fullFingerprint === fingerprintBefore, "fingerprint unchanged after rename B");
    assert(afterB.canonicalCommonName === "Name B", "canonical name updated");

    console.log("PASS: fingerprint/name invariance integration");
  } finally {
    await cleanupDisposableTestUsers(users.map((u) => u.id));
  }
}

async function main() {
  testNameNormalization();
  testNamingValidation();
  await testFingerprintInvariance();
  console.log("PASS: xenobiology naming unit checks");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
