import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { hashPassword } from "../../src/lib/auth/password";
import { resolveE2EEnv } from "./safety";

export const E2E_EMAIL_PREFIX = "xeno-e2e-";
export const E2E_EMAIL_DOMAIN = "@operative.hadeswatch.local";
export const MANIFEST_PATH = path.join(process.cwd(), "e2e/.auth/xenobiology-fixtures.json");

export type FixtureUser = {
  id: string;
  email: string;
  password: string;
  name: string;
};

export type FixtureRecord = {
  id: string;
  title: string;
  fieldNotes?: string;
  fullFingerprint?: string | null;
  displayFingerprint?: string | null;
  registryEntryId?: string | null;
};

export type FixtureDiscovery = {
  recordId: string;
  registryEntryId: string;
  fullFingerprint: string;
  publicTitle: string;
  canonicalName?: string | null;
  privateSentinel?: string;
};

export type XenobiologyFixtureManifest = {
  runId: string;
  owner: FixtureUser;
  observer: FixtureUser;
  moderator: FixtureUser;
  unsealed: FixtureRecord;
  sealedUnpublished: FixtureRecord;
  publishable: FixtureRecord;
  unnamed: FixtureDiscovery;
  pending: FixtureDiscovery;
  named: FixtureDiscovery;
  minimal: FixtureDiscovery;
  rich: FixtureDiscovery;
  withdrawn: FixtureDiscovery;
  privacy: FixtureDiscovery;
  rejected: FixtureDiscovery;
  withdrawnProposal: FixtureDiscovery;
  superseded: FixtureDiscovery;
};

function runId(): string {
  return randomBytes(4).toString("hex");
}

function password(): string {
  return `Xe2e${randomBytes(6).toString("base64url")}9`;
}

async function ensureRoles() {
  const { prisma } = await import("../../src/lib/prisma");
  for (const name of ["Operative", "Moderator"] as const) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} E2E role` },
    });
  }
}

async function createUser(input: {
  email: string;
  name: string;
  password: string;
  role: "Operative" | "Moderator";
  callsign: string;
}): Promise<FixtureUser> {
  const { prisma } = await import("../../src/lib/prisma");
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash,
      isTestAccount: true,
      accountStatus: "Approved",
      approvedAt: new Date(),
      approvalSource: "XENO_E2E_FIXTURE",
      emailVerified: new Date(),
    },
  });
  const role = await prisma.role.findUniqueOrThrow({ where: { name: input.role } });
  await prisma.userRole.create({ data: { userId: user.id, roleId: role.id } });
  await prisma.character.create({
    data: {
      userId: user.id,
      callsign: input.callsign,
      isPublic: true,
      bio: "Synthetic Xenobiology E2E fixture operative.",
    },
  });
  await prisma.userWallet.create({
    data: { userId: user.id, silverEdicts: 100 },
  });
  return { id: user.id, email: user.email, password: input.password, name: input.name };
}

async function createRecord(input: {
  ownerId: string;
  title: string;
  fieldNotes: string;
  entityType?: "FAUNA" | "PLANET";
}) {
  const { prisma } = await import("../../src/lib/prisma");
  return prisma.xenobiologyRecord.create({
    data: {
      ownerId: input.ownerId,
      entityType: input.entityType ?? "FAUNA",
      title: input.title,
      fieldNotes: input.fieldNotes,
      visibility: "PRIVATE",
      discoverySource: "WORKSHOP",
      recordState: "ACTIVE",
    },
  });
}

async function sealFauna(input: {
  userId: string;
  recordId: string;
  entityKey: string;
  extra?: Record<string, unknown>;
}) {
  const { sealXenobiologyIdentity } = await import("../../src/lib/xenobiology/seal-identity");
  await sealXenobiologyIdentity({
    userId: input.userId,
    recordId: input.recordId,
    identityFields: {
      entityKey: input.entityKey,
      bodyPlan: input.extra?.bodyPlan ?? "bilateral_cursorial",
      metabolism: input.extra?.metabolism ?? "aerobic",
      traits: input.extra?.traits ?? ["fixture_trait"],
      habitatMarkers: input.extra?.habitatMarkers ?? ["coastal_fog"],
    },
  });
}

async function publish(input: {
  userId: string;
  recordId: string;
  publicTitle: string;
  publicSummary?: string;
  publicFieldNote?: string;
  entityKey: string;
  extra?: Record<string, unknown>;
}) {
  const { prisma } = await import("../../src/lib/prisma");
  await sealFauna({
    userId: input.userId,
    recordId: input.recordId,
    entityKey: input.entityKey,
    extra: input.extra,
  });
  const sealed = await prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: input.recordId } });
  const { registerDiscovery } = await import("../../src/lib/xenobiology/discovery/register-discovery");
  await registerDiscovery({
    userId: input.userId,
    recordId: input.recordId,
    idempotencyKey: `e2e-${input.recordId}`,
    fullFingerprint: sealed.fullFingerprint!,
    publication: {
      publicTitle: input.publicTitle,
      publicSummary: input.publicSummary,
      publicFieldNote: input.publicFieldNote,
      publicationConsent: true,
      attributionConsent: true,
    },
  });
  return prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: input.recordId } });
}

export async function cleanupE2EFixtures() {
  const { prisma } = await import("../../src/lib/prisma");
  const users = await prisma.user.findMany({
    where: { email: { startsWith: E2E_EMAIL_PREFIX }, isTestAccount: true },
    select: { id: true },
  });
  const userIds = users.map((user) => user.id);
  if (!userIds.length) return;

  const records = await prisma.xenobiologyRecord.findMany({
    where: { ownerId: { in: userIds } },
    select: { id: true, registryEntryId: true },
  });
  const recordIds = records.map((record) => record.id);
  const registryIds = [
    ...new Set(
      (
        await prisma.xenobiologyDiscoveryClaim.findMany({
          where: { discovererId: { in: userIds } },
          select: { registryEntryId: true },
        })
      ).map((claim) => claim.registryEntryId),
    ),
  ];

  await prisma.xenobiologyPublication.deleteMany({
    where: { OR: [{ publisherId: { in: userIds } }, { recordId: { in: recordIds } }] },
  });
  await prisma.xenobiologyNamingProposal.deleteMany({
    where: { OR: [{ proposerId: { in: userIds } }, { registryEntryId: { in: registryIds } }] },
  });
  await prisma.xenobiologyIdempotencyKey.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.xenobiologyRecord.deleteMany({ where: { ownerId: { in: userIds } } });
  await prisma.xenobiologyDiscoveryClaim.deleteMany({ where: { discovererId: { in: userIds } } });
  if (registryIds.length) {
    await prisma.xenobiologyNameHistory.deleteMany({ where: { registryEntryId: { in: registryIds } } });
    await prisma.xenobiologyRegistryEntry.deleteMany({ where: { id: { in: registryIds } } });
  }
  await prisma.character.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.userRole.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds }, isTestAccount: true } });
}

export async function seedE2EFixtures(): Promise<XenobiologyFixtureManifest> {
  const safe = resolveE2EEnv();
  process.env.DATABASE_URL = safe.databaseUrl;
  process.env.RATE_LIMIT_ENABLED = "false";

  await cleanupE2EFixtures();
  await ensureRoles();

  const id = runId();
  const ownerPass = password();
  const observerPass = password();
  const moderatorPass = password();

  const owner = await createUser({
    email: `${E2E_EMAIL_PREFIX}owner-${id}${E2E_EMAIL_DOMAIN}`,
    name: "Test Xenobiologist",
    password: ownerPass,
    role: "Operative",
    callsign: `e2e-xenobiologist-${id}`,
  });
  const observer = await createUser({
    email: `${E2E_EMAIL_PREFIX}observer-${id}${E2E_EMAIL_DOMAIN}`,
    name: "Archive Observer",
    password: observerPass,
    role: "Operative",
    callsign: `e2e-archive-observer-${id}`,
  });
  const moderator = await createUser({
    email: `${E2E_EMAIL_PREFIX}moderator-${id}${E2E_EMAIL_DOMAIN}`,
    name: "E2E Naming Moderator",
    password: moderatorPass,
    role: "Moderator",
    callsign: `e2e-naming-mod-${id}`,
  });

  const unsealedRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Unsealed ${id}`,
    fieldNotes: "Unsealed private workshop notes.",
  });
  const sealedRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Sealed Unpublished ${id}`,
    fieldNotes: "Sealed but not published.",
  });
  await sealFauna({ userId: owner.id, recordId: sealedRow.id, entityKey: `e2e_sealed_${id}` });
  const publishableRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Publishable ${id}`,
    fieldNotes: "Ready for publication-boundary UI.",
  });
  await sealFauna({ userId: owner.id, recordId: publishableRow.id, entityKey: `e2e_publishable_${id}` });

  const privacySentinel = `PRIVATE_E2E_SENTINEL_${id}`;
  const unnamedRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Unnamed ${id}`,
    fieldNotes: privacySentinel,
  });
  const unnamedPublished = await publish({
    userId: owner.id,
    recordId: unnamedRow.id,
    entityKey: `e2e_unnamed_${id}`,
    publicTitle: `E2E Unnamed Observation ${id}`,
    publicSummary: "Sparse public summary for unnamed fixture.",
  });

  const pendingRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Pending ${id}`,
    fieldNotes: "Pending naming fixture.",
  });
  const pendingPublished = await publish({
    userId: owner.id,
    recordId: pendingRow.id,
    entityKey: `e2e_pending_${id}`,
    publicTitle: `E2E Pending Observation ${id}`,
    publicSummary: "Public summary for pending naming.",
  });
  const { submitNamingProposal } = await import("../../src/lib/xenobiology/naming/submit-proposal");
  await submitNamingProposal({
    userId: owner.id,
    registryEntryId: pendingPublished.registryEntryId!,
    proposal: { commonName: `Pending Glass Spire ${id}`, scientificName: `Vitrum spira ${id}` },
  });

  const namedRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Named ${id}`,
    fieldNotes: "Named fixture private notes.",
  });
  const namedPublished = await publish({
    userId: owner.id,
    recordId: namedRow.id,
    entityKey: `e2e_named_${id}`,
    publicTitle: `E2E Named Observation ${id}`,
    publicSummary:
      "A deliberately long public summary used to exercise wrapping in the Compendium dossier. The specimen remains a synthetic fixture and is not a production discovery.",
    publicFieldNote: "Selected public field note for the rich named dossier.",
  });
  const firstProposal = await submitNamingProposal({
    userId: owner.id,
    registryEntryId: namedPublished.registryEntryId!,
    proposal: { commonName: `Shortname ${id}` },
  });
  const { approveNamingProposal, rejectNamingProposal } = await import(
    "../../src/lib/xenobiology/naming/moderate-proposal"
  );
  await approveNamingProposal({
    moderatorId: moderator.id,
    proposalId: firstProposal.proposal.id,
    internalModeratorNote: "E2E internal note must stay private.",
  });
  const renameProposal = await submitNamingProposal({
    userId: owner.id,
    registryEntryId: namedPublished.registryEntryId!,
    proposal: {
      commonName: `Luminous Glass-Spine Runner of the Outer Fog Banks ${id}`,
      scientificName: `Cursorius vitrum ${id}`,
    },
  });
  await approveNamingProposal({
    moderatorId: moderator.id,
    proposalId: renameProposal.proposal.id,
  });

  const minimalRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Minimal ${id}`,
    fieldNotes: "Minimal public dossier private notes.",
  });
  const minimalPublished = await publish({
    userId: owner.id,
    recordId: minimalRow.id,
    entityKey: `e2e_minimal_${id}`,
    publicTitle: `E2E Minimal Observation ${id}`,
  });

  const richRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Rich ${id}`,
    fieldNotes: "Rich public dossier private notes.",
  });
  const richPublished = await publish({
    userId: owner.id,
    recordId: richRow.id,
    entityKey: `e2e_rich_${id}`,
    publicTitle: `E2E Rich Observation ${id}`,
    publicSummary: "Rich fixture public summary covering morphology, habitat, and workshop provenance literacy.",
    publicFieldNote: "Public-safe ecology note: mesopredator in coastal fog biomes.",
    extra: {
      bodyPlan: "bilateral_cursorial",
      metabolism: "chemosynthetic",
      traits: ["bioluminescent", "segmented_exoskeleton", "filter_sense"],
      habitatMarkers: ["coastal_fog", "tidal_glass"],
    },
  });

  const withdrawnRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Withdrawn ${id}`,
    fieldNotes: "Withdrawn publication fixture.",
  });
  const withdrawnPublished = await publish({
    userId: owner.id,
    recordId: withdrawnRow.id,
    entityKey: `e2e_withdrawn_${id}`,
    publicTitle: `E2E Withdrawn Observation ${id}`,
    publicSummary: "Should leave listings after withdrawal.",
  });
  const { withdrawXenobiologyPublication } = await import("../../src/lib/xenobiology/discovery/register-discovery");
  await withdrawXenobiologyPublication({ userId: owner.id, recordId: withdrawnPublished.id });

  const privacyRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Privacy ${id}`,
    fieldNotes: privacySentinel,
  });
  const privacyPublished = await publish({
    userId: owner.id,
    recordId: privacyRow.id,
    entityKey: `e2e_privacy_${id}`,
    publicTitle: `E2E Privacy Observation ${id}`,
    publicSummary: "Public-safe privacy fixture summary.",
  });

  const rejectedRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Rejected ${id}`,
    fieldNotes: "Rejected naming fixture.",
  });
  const rejectedPublished = await publish({
    userId: owner.id,
    recordId: rejectedRow.id,
    entityKey: `e2e_rejected_${id}`,
    publicTitle: `E2E Rejected Observation ${id}`,
    publicSummary: "Rejected naming public summary.",
  });
  const rejectedProposal = await submitNamingProposal({
    userId: owner.id,
    registryEntryId: rejectedPublished.registryEntryId!,
    proposal: { commonName: `Rejected Name ${id}` },
  });
  await rejectNamingProposal({
    moderatorId: moderator.id,
    proposalId: rejectedProposal.proposal.id,
    rejection: {
      rejectionReason: "formatting_or_quality",
      rejectionFeedback: "E2E claimant-visible formatting note.",
      internalModeratorNote: "SECRET_E2E_MOD_NOTE",
    },
  });

  const withdrawnProposalRow = await createRecord({
    ownerId: owner.id,
    title: `E2E Withdrawn Proposal ${id}`,
    fieldNotes: "Withdrawn proposal fixture.",
  });
  const withdrawnProposalPublished = await publish({
    userId: owner.id,
    recordId: withdrawnProposalRow.id,
    entityKey: `e2e_wprop_${id}`,
    publicTitle: `E2E Withdrawn Proposal Observation ${id}`,
  });
  const wProposal = await submitNamingProposal({
    userId: owner.id,
    registryEntryId: withdrawnProposalPublished.registryEntryId!,
    proposal: { commonName: `Withdrawn Proposal ${id}` },
  });
  const { withdrawNamingProposal } = await import("../../src/lib/xenobiology/naming/submit-proposal");
  await withdrawNamingProposal({ userId: owner.id, proposalId: wProposal.proposal.id });

  const { prisma } = await import("../../src/lib/prisma");
  const refresh = async (recordId: string) => prisma.xenobiologyRecord.findUniqueOrThrow({ where: { id: recordId } });

  const namedFresh = await refresh(namedPublished.id);
  const unnamedFresh = await refresh(unnamedPublished.id);
  const pendingFresh = await refresh(pendingPublished.id);
  const minimalFresh = await refresh(minimalPublished.id);
  const richFresh = await refresh(richPublished.id);
  const withdrawnFresh = await refresh(withdrawnPublished.id);
  const privacyFresh = await refresh(privacyPublished.id);
  const rejectedFresh = await refresh(rejectedPublished.id);
  const wpropFresh = await refresh(withdrawnProposalPublished.id);
  const sealedFresh = await refresh(sealedRow.id);
  const publishableFresh = await refresh(publishableRow.id);

  const manifest: XenobiologyFixtureManifest = {
    runId: id,
    owner,
    observer,
    moderator,
    unsealed: { id: unsealedRow.id, title: unsealedRow.title, fieldNotes: unsealedRow.fieldNotes },
    sealedUnpublished: {
      id: sealedFresh.id,
      title: sealedFresh.title,
      fullFingerprint: sealedFresh.fullFingerprint,
      displayFingerprint: sealedFresh.displayFingerprint,
    },
    publishable: {
      id: publishableFresh.id,
      title: publishableFresh.title,
      fullFingerprint: publishableFresh.fullFingerprint,
      displayFingerprint: publishableFresh.displayFingerprint,
    },
    unnamed: {
      recordId: unnamedFresh.id,
      registryEntryId: unnamedFresh.registryEntryId!,
      fullFingerprint: unnamedFresh.fullFingerprint!,
      publicTitle: `E2E Unnamed Observation ${id}`,
    },
    pending: {
      recordId: pendingFresh.id,
      registryEntryId: pendingFresh.registryEntryId!,
      fullFingerprint: pendingFresh.fullFingerprint!,
      publicTitle: `E2E Pending Observation ${id}`,
    },
    named: {
      recordId: namedFresh.id,
      registryEntryId: namedFresh.registryEntryId!,
      fullFingerprint: namedFresh.fullFingerprint!,
      publicTitle: `E2E Named Observation ${id}`,
      canonicalName: `Luminous Glass-Spine Runner of the Outer Fog Banks ${id}`,
    },
    minimal: {
      recordId: minimalFresh.id,
      registryEntryId: minimalFresh.registryEntryId!,
      fullFingerprint: minimalFresh.fullFingerprint!,
      publicTitle: `E2E Minimal Observation ${id}`,
    },
    rich: {
      recordId: richFresh.id,
      registryEntryId: richFresh.registryEntryId!,
      fullFingerprint: richFresh.fullFingerprint!,
      publicTitle: `E2E Rich Observation ${id}`,
    },
    withdrawn: {
      recordId: withdrawnFresh.id,
      registryEntryId: withdrawnFresh.registryEntryId!,
      fullFingerprint: withdrawnFresh.fullFingerprint!,
      publicTitle: `E2E Withdrawn Observation ${id}`,
    },
    privacy: {
      recordId: privacyFresh.id,
      registryEntryId: privacyFresh.registryEntryId!,
      fullFingerprint: privacyFresh.fullFingerprint!,
      publicTitle: `E2E Privacy Observation ${id}`,
      privateSentinel: privacySentinel,
    },
    rejected: {
      recordId: rejectedFresh.id,
      registryEntryId: rejectedFresh.registryEntryId!,
      fullFingerprint: rejectedFresh.fullFingerprint!,
      publicTitle: `E2E Rejected Observation ${id}`,
    },
    withdrawnProposal: {
      recordId: wpropFresh.id,
      registryEntryId: wpropFresh.registryEntryId!,
      fullFingerprint: wpropFresh.fullFingerprint!,
      publicTitle: `E2E Withdrawn Proposal Observation ${id}`,
    },
    superseded: {
      recordId: namedFresh.id,
      registryEntryId: namedFresh.registryEntryId!,
      fullFingerprint: namedFresh.fullFingerprint!,
      publicTitle: `E2E Named Observation ${id}`,
      canonicalName: `Luminous Glass-Spine Runner of the Outer Fog Banks ${id}`,
    },
  };

  mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  return manifest;
}
