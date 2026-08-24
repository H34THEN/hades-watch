import { isXenobiologyServiceError } from "../src/lib/xenobiology/errors";

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

async function expectServiceError(fn: () => Promise<unknown>, code: string, label: string) {
  try {
    await fn();
    fail(`${label}: expected ${code}`);
  } catch (error) {
    if (!isXenobiologyServiceError(error) || error.code !== code) {
      console.error(error);
      fail(`${label}: expected ${code}, got ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

async function createPublishedSpecimen(input: {
  userId: string;
  entityKey: string;
  privateNote: string;
  publicTitle: string;
}) {
  const { prisma } = await import("../src/lib/prisma");
  const { sealXenobiologyIdentity } = await import("../src/lib/xenobiology/seal-identity");
  const { registerDiscovery } = await import("../src/lib/xenobiology/discovery/register-discovery");

  const record = await prisma.xenobiologyRecord.create({
    data: {
      ownerId: input.userId,
      entityType: "FAUNA",
      title: "Integration Test Specimen",
      fieldNotes: input.privateNote,
      visibility: "PRIVATE",
      discoverySource: "WORKSHOP",
      recordState: "ACTIVE",
    },
  });

  await sealXenobiologyIdentity({
    userId: input.userId,
    recordId: record.id,
    identityFields: {
      entityKey: input.entityKey,
      bodyPlan: "bipedal",
      metabolism: "chemosynthetic",
      traits: ["integration_trait"],
    },
  });

  const sealed = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: record.id } });
  await registerDiscovery({
    userId: input.userId,
    recordId: record.id,
    idempotencyKey: `integration-${input.entityKey}-${Date.now()}`,
    fullFingerprint: sealed.fullFingerprint!,
    publication: {
      publicTitle: input.publicTitle,
      publicationConsent: true,
      attributionConsent: true,
    },
  });

  const registered = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: record.id } });
  return {
    recordId: record.id,
    fullFingerprint: registered.fullFingerprint!,
    registryEntryId: registered.registryEntryId!,
    privateNote: input.privateNote,
    publicTitle: input.publicTitle,
  };
}

async function testCrossUserRecordAuthorization() {
  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { getMyXenobiologyRecord } = await import("../src/lib/xenobiology/queries");
  const { sealXenobiologyIdentity } = await import("../src/lib/xenobiology/seal-identity");
  const { registerDiscovery, withdrawXenobiologyPublication } = await import(
    "../src/lib/xenobiology/discovery/register-discovery"
  );

  const [userA, userB] = await createDisposableTestUsers(2);
  const stamp = Date.now();

  try {
    const record = await prisma.xenobiologyRecord.create({
      data: {
        ownerId: userA.id,
        entityType: "FAUNA",
        title: "Private A Record",
        fieldNotes: `PRIVATE_NOTE_${stamp}`,
        visibility: "PRIVATE",
        discoverySource: "WORKSHOP",
        recordState: "ACTIVE",
      },
    });

    assert((await getMyXenobiologyRecord(userB.id, record.id)) === null, "B cannot retrieve A record");
    assert((await getMyXenobiologyRecord(userA.id, record.id)) !== null, "A can retrieve own record");

    await expectServiceError(
      () =>
        sealXenobiologyIdentity({
          userId: userB.id,
          recordId: record.id,
          identityFields: {
            entityKey: `cross_${stamp}`,
            bodyPlan: "bipedal",
            metabolism: "chemosynthetic",
          },
        }),
      "RECORD_NOT_OWNED",
      "B cannot seal A record",
    );

    await sealXenobiologyIdentity({
      userId: userA.id,
      recordId: record.id,
      identityFields: {
        entityKey: `cross_${stamp}`,
        bodyPlan: "bipedal",
        metabolism: "chemosynthetic",
        traits: ["a"],
      },
    });

    const sealed = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: record.id } });

    await expectServiceError(
      () =>
        registerDiscovery({
          userId: userB.id,
          recordId: record.id,
          idempotencyKey: `cross-pub-${stamp}`,
          fullFingerprint: sealed.fullFingerprint!,
          publication: {
            publicTitle: "Should Fail",
            publicationConsent: true,
            attributionConsent: true,
          },
        }),
      "RECORD_NOT_OWNED",
      "B cannot publish A record",
    );

    await expectServiceError(
      () => withdrawXenobiologyPublication({ userId: userB.id, recordId: record.id }),
      "PUBLICATION_NOT_OWNED",
      "B cannot withdraw A publication before publish",
    );

    console.log("PASS: cross-user record authorization");
  } finally {
    await cleanupDisposableTestUsers([userA.id, userB.id]);
  }
}

async function testCrossUserPublicationOwnership() {
  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { registerDiscovery, withdrawXenobiologyPublication } = await import(
    "../src/lib/xenobiology/discovery/register-discovery"
  );
  const { getMyXenobiologyRecord } = await import("../src/lib/xenobiology/queries");

  const [userA, userB] = await createDisposableTestUsers(2);
  const stamp = Date.now();

  try {
    const specimen = await createPublishedSpecimen({
      userId: userA.id,
      entityKey: `pub_own_${stamp}`,
      privateNote: `PRIVATE_NOTE_${stamp}`,
      publicTitle: "A Public Observation",
    });

    await expectServiceError(
      () => withdrawXenobiologyPublication({ userId: userB.id, recordId: specimen.recordId }),
      "PUBLICATION_NOT_OWNED",
      "B cannot withdraw A publication",
    );

    assert((await getMyXenobiologyRecord(userB.id, specimen.recordId)) === null, "B cannot access A record");

    const observerRecord = await prisma.xenobiologyRecord.create({
      data: {
        ownerId: userB.id,
        entityType: "FAUNA",
        title: "Observer Record",
        fieldNotes: "Observer private",
        visibility: "PRIVATE",
        discoverySource: "WORKSHOP",
        recordState: "ACTIVE",
      },
    });

    const { sealXenobiologyIdentity } = await import("../src/lib/xenobiology/seal-identity");
    await sealXenobiologyIdentity({
      userId: userB.id,
      recordId: observerRecord.id,
      identityFields: {
        entityKey: `pub_own_${stamp}`,
        bodyPlan: "bipedal",
        metabolism: "chemosynthetic",
        traits: ["integration_trait"],
      },
    });

    const observerSealed = await prisma.xenobiologyRecord.findUniqueOrThrow({
      where: { id: observerRecord.id },
    });

    const observerOutcome = await registerDiscovery({
      userId: userB.id,
      recordId: observerRecord.id,
      idempotencyKey: `observer-${stamp}`,
      fullFingerprint: observerSealed.fullFingerprint!,
      publication: {
        publicTitle: "B Observer Publication",
        publicationConsent: true,
        attributionConsent: true,
      },
    });

    assert(
      observerOutcome.status === "ALREADY_REGISTERED_BY_OTHER",
      "observer registration acknowledges existing first discoverer",
    );

    console.log("PASS: cross-user publication ownership");
  } finally {
    await cleanupDisposableTestUsers([userA.id, userB.id]);
  }
}

async function testWithdrawalLifecycle() {
  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { withdrawXenobiologyPublication } = await import("../src/lib/xenobiology/discovery/register-discovery");
  const { getPublicRegistryDetail } = await import("../src/lib/xenobiology/compendium/queries");

  const [userA] = await createDisposableTestUsers(1);
  const stamp = Date.now();

  try {
    const specimen = await createPublishedSpecimen({
      userId: userA.id,
      entityKey: `withdraw_${stamp}`,
      privateNote: `PRIVATE_NOTE_${stamp}`,
      publicTitle: "Withdrawal Test Publication",
    });

    const before = await getPublicRegistryDetail(specimen.fullFingerprint);
    assert(Boolean(before && before.observations.length > 0), "public compendium shows publication before withdraw");

    const claimBefore = await prisma.xenobiologyDiscoveryClaim.findUnique({
      where: { registryEntryId: specimen.registryEntryId },
    });
    const registryBefore = await prisma.xenobiologyRegistryEntry.findUniqueOrThrow({
      where: { id: specimen.registryEntryId },
    });
    const fingerprint = registryBefore.fullFingerprint;

    await withdrawXenobiologyPublication({ userId: userA.id, recordId: specimen.recordId });

    const after = await getPublicRegistryDetail(specimen.fullFingerprint);
    assert(after === null || after.observations.length === 0, "withdrawn publication hidden from public detail");

    const record = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: specimen.recordId } });
    assert(record.deletedAt === null, "private record survives withdrawal");

    const registryAfter = await prisma.xenobiologyRegistryEntry.findUniqueOrThrow({
      where: { id: specimen.registryEntryId },
    });
    assert(registryAfter.fullFingerprint === fingerprint, "registry fingerprint unchanged");

    const claimAfter = await prisma.xenobiologyDiscoveryClaim.findUnique({
      where: { registryEntryId: specimen.registryEntryId },
    });
    assert(Boolean(claimAfter), "discovery claim survives");
    assert(claimAfter!.discovererId === claimBefore!.discovererId, "first discoverer unchanged");

    console.log("PASS: withdrawal lifecycle");
  } finally {
    await cleanupDisposableTestUsers([userA.id]);
  }
}

async function testIdentityLock() {
  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { sealXenobiologyIdentity } = await import("../src/lib/xenobiology/seal-identity");

  const [userA] = await createDisposableTestUsers(1);
  const stamp = Date.now();

  try {
    const specimen = await createPublishedSpecimen({
      userId: userA.id,
      entityKey: `lock_${stamp}`,
      privateNote: `PRIVATE_NOTE_${stamp}`,
      publicTitle: "Lock Test",
    });

    const locked = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: specimen.recordId } });
    assert(locked.identityLocked === true, "record identity locked after registration");
    const fingerprintBefore = locked.fullFingerprint!;

    await expectServiceError(
      () =>
        sealXenobiologyIdentity({
          userId: userA.id,
          recordId: specimen.recordId,
          identityFields: {
            entityKey: `lock_${stamp}`,
            bodyPlan: "tripedal",
            metabolism: "chemosynthetic",
            traits: ["changed"],
          },
        }),
      "IDENTITY_LOCKED",
      "identity-defining re-seal rejected",
    );

    await prisma.xenobiologyRecord.update({
      where: { id: specimen.recordId },
      data: {
        title: "Updated Private Title",
        fieldNotes: "Updated private notes allowed",
      },
    });

    const after = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: specimen.recordId } });
    assert(after.fullFingerprint === fingerprintBefore, "fingerprint unchanged after private edits");
    assert(after.title === "Updated Private Title", "private title editable");

    console.log("PASS: identity lock integration");
  } finally {
    await cleanupDisposableTestUsers([userA.id]);
  }
}

async function testNamingEligibility() {
  await import("dotenv/config");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { submitNamingProposal } = await import("../src/lib/xenobiology/naming/submit-proposal");

  const [userA, userB] = await createDisposableTestUsers(2);
  const stamp = Date.now();

  try {
    const specimen = await createPublishedSpecimen({
      userId: userA.id,
      entityKey: `name_elig_${stamp}`,
      privateNote: `PRIVATE_NOTE_${stamp}`,
      publicTitle: "Naming Eligibility Test",
    });

    await submitNamingProposal({
      userId: userA.id,
      registryEntryId: specimen.registryEntryId,
      proposal: { commonName: "Eligible Name" },
    });

    await expectServiceError(
      () =>
        submitNamingProposal({
          userId: userB.id,
          registryEntryId: specimen.registryEntryId,
          proposal: { commonName: "Observer Name Attempt" },
        }),
      "NAMING_NOT_ELIGIBLE",
      "observer cannot propose canonical name",
    );

    console.log("PASS: naming eligibility integration");
  } finally {
    await cleanupDisposableTestUsers([userA.id, userB.id]);
  }
}

async function testNamingProposalConcurrency() {
  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { submitNamingProposal } = await import("../src/lib/xenobiology/naming/submit-proposal");
  const { isXenobiologyServiceError: isXenoErr } = await import("../src/lib/xenobiology/errors");

  const [userA] = await createDisposableTestUsers(1);
  const stamp = Date.now();

  try {
    const specimen = await createPublishedSpecimen({
      userId: userA.id,
      entityKey: `name_conc_${stamp}`,
      privateNote: `PRIVATE_NOTE_${stamp}`,
      publicTitle: "Naming Concurrency Test",
    });

    const outcomes = await Promise.allSettled([
      submitNamingProposal({
        userId: userA.id,
        registryEntryId: specimen.registryEntryId,
        proposal: { commonName: "Concurrent A" },
      }),
      submitNamingProposal({
        userId: userA.id,
        registryEntryId: specimen.registryEntryId,
        proposal: { commonName: "Concurrent B" },
      }),
    ]);

    const fulfilled = outcomes.filter((o) => o.status === "fulfilled");
    const rejected = outcomes.filter((o) => o.status === "rejected");
    assert(fulfilled.length === 1, "exactly one concurrent proposal succeeds");
    assert(rejected.length === 1, "second concurrent proposal conflicts safely");
    const rejectedError = (rejected[0] as PromiseRejectedResult).reason;
    assert(
      isXenoErr(rejectedError) && rejectedError.code === "NAMING_PROPOSAL_ALREADY_ACTIVE",
      "conflict uses stable error code",
    );

    const pendingCount = await prisma.xenobiologyNamingProposal.count({
      where: { registryEntryId: specimen.registryEntryId, status: "PENDING" },
    });
    assert(pendingCount === 1, "only one active pending proposal");

    console.log("PASS: naming proposal concurrency");
  } finally {
    await cleanupDisposableTestUsers([userA.id]);
  }
}

async function testModeratorAuthorization() {
  await import("dotenv/config");
  const { createDisposableTestUsers, cleanupDisposableTestUsers, grantModeratorRole } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { submitNamingProposal } = await import("../src/lib/xenobiology/naming/submit-proposal");
  const { approveNamingProposal, rejectNamingProposal } = await import(
    "../src/lib/xenobiology/naming/moderate-proposal"
  );

  const [discoverer, ordinary, moderator] = await createDisposableTestUsers(3);
  const stamp = Date.now();

  try {
    const specimen = await createPublishedSpecimen({
      userId: discoverer.id,
      entityKey: `mod_auth_${stamp}`,
      privateNote: `PRIVATE_NOTE_${stamp}`,
      publicTitle: "Moderator Auth Test",
    });

    const proposal = await submitNamingProposal({
      userId: discoverer.id,
      registryEntryId: specimen.registryEntryId,
      proposal: { commonName: "Moderator Auth Name" },
    });

    await expectServiceError(
      () => approveNamingProposal({ moderatorId: ordinary.id, proposalId: proposal.proposal.id }),
      "MODERATOR_PERMISSION_REQUIRED",
      "ordinary user cannot approve",
    );

    await expectServiceError(
      () =>
        rejectNamingProposal({
          moderatorId: ordinary.id,
          proposalId: proposal.proposal.id,
          rejection: { rejectionReason: "other", rejectionFeedback: "nope" },
        }),
      "MODERATOR_PERMISSION_REQUIRED",
      "ordinary user cannot reject",
    );

    assert(await grantModeratorRole(moderator.id), "moderator role granted to disposable user");
    await approveNamingProposal({ moderatorId: moderator.id, proposalId: proposal.proposal.id });

    console.log("PASS: moderator authorization integration");
  } finally {
    await cleanupDisposableTestUsers([discoverer.id, ordinary.id, moderator.id]);
  }
}

async function testReportWorkflow() {
  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers, grantModeratorRole } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { submitNamingProposal } = await import("../src/lib/xenobiology/naming/submit-proposal");
  const { approveNamingProposal, resolveNameReport } = await import(
    "../src/lib/xenobiology/naming/moderate-proposal"
  );
  const { XENO_NAME_REPORT_TARGET } = await import("../src/lib/xenobiology/naming/types");

  const [discoverer, reporter, moderator] = await createDisposableTestUsers(3);
  const stamp = Date.now();

  try {
    const specimen = await createPublishedSpecimen({
      userId: discoverer.id,
      entityKey: `report_${stamp}`,
      privateNote: `PRIVATE_NOTE_${stamp}`,
      publicTitle: "Report Workflow Test",
    });

    const proposal = await submitNamingProposal({
      userId: discoverer.id,
      registryEntryId: specimen.registryEntryId,
      proposal: { commonName: "Reported Canonical Name" },
    });

    assert(await grantModeratorRole(moderator.id), "moderator role available");
    await approveNamingProposal({ moderatorId: moderator.id, proposalId: proposal.proposal.id });

    const registryBefore = await prisma.xenobiologyRegistryEntry.findUniqueOrThrow({
      where: { id: specimen.registryEntryId },
    });
    const fingerprint = registryBefore.fullFingerprint;
    const claimBefore = await prisma.xenobiologyDiscoveryClaim.findUniqueOrThrow({
      where: { registryEntryId: specimen.registryEntryId },
    });

    const report = await prisma.moderationReport.create({
      data: {
        reporterId: reporter.id,
        targetType: XENO_NAME_REPORT_TARGET,
        targetId: specimen.registryEntryId,
        reason: "[other] Test report for canonical name",
        status: "Open",
      },
    });

    const registryAfterReport = await prisma.xenobiologyRegistryEntry.findUniqueOrThrow({
      where: { id: specimen.registryEntryId },
    });
    assert(registryAfterReport.canonicalCommonName === "Reported Canonical Name", "report does not hide name");

    await expectServiceError(
      () => resolveNameReport({ moderatorId: reporter.id, reportId: report.id, status: "Dismissed" }),
      "MODERATOR_PERMISSION_REQUIRED",
      "ordinary user cannot resolve report",
    );

    await resolveNameReport({ moderatorId: moderator.id, reportId: report.id, status: "Dismissed" });

    const registryFinal = await prisma.xenobiologyRegistryEntry.findUniqueOrThrow({
      where: { id: specimen.registryEntryId },
    });
    assert(registryFinal.fullFingerprint === fingerprint, "fingerprint unchanged after report resolution");
    const claimFinal = await prisma.xenobiologyDiscoveryClaim.findUniqueOrThrow({
      where: { registryEntryId: specimen.registryEntryId },
    });
    assert(claimFinal.discovererId === claimBefore.discovererId, "discoverer unchanged after report");

    console.log("PASS: report workflow integration");
  } finally {
    await cleanupDisposableTestUsers([discoverer.id, reporter.id, moderator.id]);
  }
}

async function testDossierPrivacy() {
  await import("dotenv/config");
  const { prisma } = await import("../src/lib/prisma");
  const { createDisposableTestUsers, cleanupDisposableTestUsers, grantModeratorRole } = await import(
    "./test-xenobiology-integration-fixtures"
  );
  const { getXenobiologyDossierForUser } = await import("../src/lib/xenobiology/dossier/queries");
  const { submitNamingProposal } = await import("../src/lib/xenobiology/naming/submit-proposal");
  const { approveNamingProposal, rejectNamingProposal } = await import(
    "../src/lib/xenobiology/naming/moderate-proposal"
  );

  const [userA, moderator] = await createDisposableTestUsers(2);
  const stamp = Date.now();
  const privateNote = `DOSSIER_PRIVATE_${stamp}`;
  const pendingName = `Pending Secret ${stamp}`;
  const rejectedName = `Rejected Secret ${stamp}`;
  const proposalNote = `MODERATOR_ONLY_NOTE_${stamp}`;

  try {
    await prisma.xenobiologyRecord.create({
      data: {
        ownerId: userA.id,
        entityType: "FLORA",
        title: "Private Unpublished Record",
        fieldNotes: privateNote,
        visibility: "PRIVATE",
        discoverySource: "WORKSHOP",
        recordState: "ACTIVE",
      },
    });

    const published = await createPublishedSpecimen({
      userId: userA.id,
      entityKey: `dossier_${stamp}`,
      privateNote,
      publicTitle: "Public Observation Title",
    });

    const withdrawnRecord = await prisma.xenobiologyRecord.create({
      data: {
        ownerId: userA.id,
        entityType: "FAUNA",
        title: "Withdrawn Source Record",
        fieldNotes: privateNote,
        visibility: "PRIVATE",
        discoverySource: "WORKSHOP",
        recordState: "ACTIVE",
        identitySchemaVersion: "xenobiology.identity.v1",
        identityPayload: { speciesKey: `withdrawn_${stamp}`, bodyPlan: "bipedal", metabolism: "x" },
        fullFingerprint: published.fullFingerprint,
        displayFingerprint: "XB1-0000-0000-0000-0000",
        registryEntryId: published.registryEntryId,
        identityLocked: true,
      },
    });

    await prisma.xenobiologyPublication.create({
      data: {
        recordId: withdrawnRecord.id,
        registryEntryId: published.registryEntryId,
        publisherId: userA.id,
        entityType: "FAUNA",
        publicTitle: "Withdrawn Observation",
        state: "WITHDRAWN",
        withdrawnAt: new Date(),
      },
    });

    const pending = await submitNamingProposal({
      userId: userA.id,
      registryEntryId: published.registryEntryId,
      proposal: { commonName: pendingName, proposalNote },
    });

    await prisma.xenobiologyNamingProposal.update({
      where: { id: pending.proposal.id },
      data: { activeSlotKey: null, status: "WITHDRAWN" },
    });

    const rejected = await submitNamingProposal({
      userId: userA.id,
      registryEntryId: published.registryEntryId,
      proposal: { commonName: rejectedName, proposalNote },
    });

    assert(await grantModeratorRole(moderator.id), "moderator role granted");
    await rejectNamingProposal({
      moderatorId: moderator.id,
      proposalId: rejected.proposal.id,
      rejection: {
        rejectionReason: "other",
        rejectionFeedback: "test rejection",
        internalModeratorNote: proposalNote,
      },
    });

    const approved = await submitNamingProposal({
      userId: userA.id,
      registryEntryId: published.registryEntryId,
      proposal: { commonName: "Approved Dossier Name" },
    });
    await approveNamingProposal({ moderatorId: moderator.id, proposalId: approved.proposal.id });

    const dossier = await getXenobiologyDossierForUser(userA.id);
    const serialized = JSON.stringify(dossier);

    assert(!serialized.includes(privateNote), "private field notes absent");
    assert(!serialized.includes(pendingName), "pending proposal text absent");
    assert(!serialized.includes(rejectedName), "rejected proposal text absent");
    assert(!serialized.includes(proposalNote), "proposal private note absent");
    assert(!serialized.includes("Withdrawn Observation"), "withdrawn publication absent");
    assert(serialized.includes("Approved Dossier Name"), "approved canonical name may appear");

    console.log("PASS: dossier privacy integration");
  } finally {
    await cleanupDisposableTestUsers([userA.id, moderator.id]);
  }
}

async function main() {
  if (process.env.RUN_XENO_INTEGRATION !== "1") {
    console.log("SKIP: xenobiology authorization integration (set RUN_XENO_INTEGRATION=1)");
    return;
  }

  await testCrossUserRecordAuthorization();
  await testCrossUserPublicationOwnership();
  await testWithdrawalLifecycle();
  await testIdentityLock();
  await testNamingEligibility();
  await testNamingProposalConcurrency();
  await testModeratorAuthorization();
  await testReportWorkflow();
  await testDossierPrivacy();
  console.log("PASS: xenobiology authorization integration suite");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
