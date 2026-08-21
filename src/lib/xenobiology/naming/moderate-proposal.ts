import { writeAuditLog } from "@/lib/audit";
import { XenobiologyServiceError } from "@/lib/xenobiology/errors";
import { findPotentialNameCollisions } from "@/lib/xenobiology/naming/collision-query";
import { namingRejectionInputSchema } from "@/lib/xenobiology/naming/validation";
import { prisma } from "@/lib/prisma";

export async function approveNamingProposal(input: {
  moderatorId: string;
  proposalId: string;
  internalModeratorNote?: string;
}) {
  const proposal = await prisma.xenobiologyNamingProposal.findUnique({
    where: { id: input.proposalId },
    include: { registryEntry: true },
  });
  if (!proposal) {
    throw new XenobiologyServiceError("NAMING_PROPOSAL_NOT_FOUND", "Proposal not found.");
  }
  if (proposal.status !== "PENDING" || proposal.activeSlotKey !== proposal.registryEntryId) {
    throw new XenobiologyServiceError("NAMING_PROPOSAL_NOT_PENDING", "Proposal is not pending review.");
  }

  const collisions = await findPotentialNameCollisions({
    commonNameNormalized: proposal.commonNameNormalized,
    scientificNameNormalized: proposal.scientificNameNormalized,
    excludeRegistryEntryId: proposal.registryEntryId,
  });

  const hadCanonical = Boolean(proposal.registryEntry.canonicalCommonName);
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    const currentHistory = await tx.xenobiologyNameHistory.findFirst({
      where: { registryEntryId: proposal.registryEntryId, supersededAt: null },
      orderBy: { effectiveAt: "desc" },
    });

    if (currentHistory) {
      await tx.xenobiologyNameHistory.update({
        where: { id: currentHistory.id },
        data: { supersededAt: now },
      });
    }

    await tx.xenobiologyRegistryEntry.update({
      where: { id: proposal.registryEntryId },
      data: {
        canonicalCommonName: proposal.commonName,
        canonicalCommonNameNormalized: proposal.commonNameNormalized,
        canonicalScientificName: proposal.scientificName,
        canonicalScientificNameNormalized: proposal.scientificNameNormalized,
        canonicalPronunciation: proposal.pronunciation,
        canonicalNameUpdatedAt: now,
      },
    });

    await tx.xenobiologyNameHistory.create({
      data: {
        registryEntryId: proposal.registryEntryId,
        proposalId: proposal.id,
        commonName: proposal.commonName,
        scientificName: proposal.scientificName,
        pronunciation: proposal.pronunciation,
        effectiveAt: now,
        reasonCategory: hadCanonical ? "rename_approved" : "initial_approval",
      },
    });

    await tx.xenobiologyNamingProposal.update({
      where: { id: proposal.id },
      data: {
        status: "APPROVED",
        activeSlotKey: null,
        reviewedAt: now,
        reviewedById: input.moderatorId,
        internalModeratorNote: input.internalModeratorNote ?? null,
      },
    });

    if (hadCanonical) {
      await tx.xenobiologyNamingProposal.updateMany({
        where: {
          registryEntryId: proposal.registryEntryId,
          status: "APPROVED",
          id: { not: proposal.id },
        },
        data: { status: "SUPERSEDED" },
      });
    }
  });

  await writeAuditLog({
    action: hadCanonical ? "xenobiology.naming.rename_approved" : "xenobiology.naming.approved",
    actorId: input.moderatorId,
    metadata: {
      registryEntryId: proposal.registryEntryId,
      proposalId: proposal.id,
      result: "approved",
    },
  });

  return { proposal, collisions };
}

export async function rejectNamingProposal(input: {
  moderatorId: string;
  proposalId: string;
  rejection: unknown;
}) {
  const parsed = namingRejectionInputSchema.safeParse(input.rejection);
  if (!parsed.success) {
    throw new XenobiologyServiceError(
      "NAMING_PROPOSAL_INVALID",
      parsed.error.issues[0]?.message ?? "Invalid rejection payload.",
    );
  }

  const proposal = await prisma.xenobiologyNamingProposal.findUnique({
    where: { id: input.proposalId },
  });
  if (!proposal) {
    throw new XenobiologyServiceError("NAMING_PROPOSAL_NOT_FOUND", "Proposal not found.");
  }
  if (proposal.status !== "PENDING") {
    throw new XenobiologyServiceError("NAMING_PROPOSAL_NOT_PENDING", "Proposal is not pending review.");
  }

  await prisma.xenobiologyNamingProposal.update({
    where: { id: proposal.id },
    data: {
      status: "REJECTED",
      activeSlotKey: null,
      reviewedAt: new Date(),
      reviewedById: input.moderatorId,
      rejectionReason: parsed.data.rejectionReason,
      rejectionFeedback: parsed.data.rejectionFeedback,
      internalModeratorNote: parsed.data.internalModeratorNote ?? null,
    },
  });

  await writeAuditLog({
    action: "xenobiology.naming.rejected",
    actorId: input.moderatorId,
    metadata: {
      registryEntryId: proposal.registryEntryId,
      proposalId: proposal.id,
      result: "rejected",
    },
  });
}
