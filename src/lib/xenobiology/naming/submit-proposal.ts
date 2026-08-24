import { Prisma } from "@/generated/prisma/client";
import { writeAuditLog } from "@/lib/audit";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import { XenobiologyServiceError } from "@/lib/xenobiology/errors";
import { assertNamingEligible } from "@/lib/xenobiology/naming/eligibility";
import { findPotentialNameCollisions } from "@/lib/xenobiology/naming/collision-query";
import {
  normalizeNameForComparison,
  normalizeOptionalNameForComparison,
} from "@/lib/xenobiology/naming/normalize-name";
import { namingProposalInputSchema } from "@/lib/xenobiology/naming/validation";
import { prisma } from "@/lib/prisma";

async function enforceNamingRateLimit(userId: string): Promise<void> {
  try {
    await rateLimitOrThrow(
      { key: `xeno:naming:day:${userId}`, limit: 10, windowSec: 86400 },
      "Temporary daily naming proposal limit reached.",
    );
    await rateLimitOrThrow(
      { key: `xeno:naming:burst:${userId}`, limit: 3, windowSec: 300 },
      "Too many naming proposals. Please wait before trying again.",
    );
  } catch (error) {
    if (error instanceof RateLimitError) {
      throw new XenobiologyServiceError("NAMING_RATE_LIMITED", error.message, 429);
    }
    throw error;
  }
}

export async function submitNamingProposal(input: {
  userId: string;
  registryEntryId: string;
  proposal: unknown;
}) {
  await enforceNamingRateLimit(input.userId);
  await assertNamingEligible(input.userId, input.registryEntryId);

  const parsed = namingProposalInputSchema.safeParse(input.proposal);
  if (!parsed.success) {
    throw new XenobiologyServiceError(
      "NAMING_PROPOSAL_INVALID",
      parsed.error.issues[0]?.message ?? "Invalid naming proposal.",
    );
  }

  const registry = await prisma.xenobiologyRegistryEntry.findUnique({
    where: { id: input.registryEntryId },
    select: { id: true, fullFingerprint: true },
  });
  if (!registry) {
    throw new XenobiologyServiceError("REJECTED_PAYLOAD", "Registry identity not found.");
  }

  const commonNameNormalized = normalizeNameForComparison(parsed.data.commonName);
  const scientificNameNormalized = normalizeOptionalNameForComparison(parsed.data.scientificName);
  const collisions = await findPotentialNameCollisions({
    commonNameNormalized,
    scientificNameNormalized,
    excludeRegistryEntryId: registry.id,
  });

  try {
    const proposal = await prisma.xenobiologyNamingProposal.create({
      data: {
        registryEntryId: registry.id,
        proposerId: input.userId,
        commonName: parsed.data.commonName,
        commonNameNormalized,
        scientificName: parsed.data.scientificName ?? null,
        scientificNameNormalized,
        pronunciation: parsed.data.pronunciation ?? null,
        proposalNote: parsed.data.proposalNote ?? null,
        status: "PENDING",
        activeSlotKey: registry.id,
      },
    });

    await writeAuditLog({
      action: "xenobiology.naming.proposed",
      actorId: input.userId,
      metadata: {
        registryEntryId: registry.id,
        proposalId: proposal.id,
        result: "proposed",
      },
    });

    return { proposal, collisions };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new XenobiologyServiceError(
        "NAMING_PROPOSAL_ALREADY_ACTIVE",
        "A naming proposal is already pending for this identity.",
      );
    }
    throw error;
  }
}

export async function withdrawNamingProposal(input: {
  userId: string;
  proposalId: string;
}) {
  const proposal = await prisma.xenobiologyNamingProposal.findUnique({
    where: { id: input.proposalId },
  });
  if (!proposal) {
    throw new XenobiologyServiceError("NAMING_PROPOSAL_NOT_FOUND", "Proposal not found.");
  }
  if (proposal.proposerId !== input.userId) {
    throw new XenobiologyServiceError("NAMING_PROPOSAL_NOT_OWNED", "You may only withdraw your own proposal.");
  }
  if (proposal.status !== "PENDING") {
    throw new XenobiologyServiceError("NAMING_PROPOSAL_NOT_PENDING", "Only pending proposals may be withdrawn.");
  }

  await prisma.xenobiologyNamingProposal.update({
    where: { id: proposal.id },
    data: {
      status: "WITHDRAWN",
      activeSlotKey: null,
      reviewedAt: new Date(),
    },
  });

  await writeAuditLog({
    action: "xenobiology.naming.withdrawn",
    actorId: input.userId,
    metadata: {
      registryEntryId: proposal.registryEntryId,
      proposalId: proposal.id,
      result: "withdrawn",
    },
  });
}
