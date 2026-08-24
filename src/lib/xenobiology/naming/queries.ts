import { prisma } from "@/lib/prisma";
import { entityTypeFromPrisma } from "@/lib/xenobiology/enums";
import { getDiscovererPublicDisplay } from "@/lib/xenobiology/discoverer-display";
import { isNamingEligible } from "@/lib/xenobiology/naming/eligibility";
import type {
  PublicCanonicalName,
  PublicNameHistoryEntry,
  XenobiologyNamingPublicState,
} from "@/lib/xenobiology/naming/types";

export function getNamingPublicState(input: {
  canonicalCommonName: string | null;
  hasPendingProposal: boolean;
}): XenobiologyNamingPublicState {
  if (input.canonicalCommonName) return "named";
  if (input.hasPendingProposal) return "pending_review";
  return "unnamed";
}

export function toPublicCanonicalName(registry: {
  canonicalCommonName: string | null;
  canonicalScientificName: string | null;
  canonicalPronunciation: string | null;
  canonicalNameUpdatedAt: Date | null;
  namingProposals?: { id: string }[];
}): PublicCanonicalName {
  const hasPending = (registry.namingProposals?.length ?? 0) > 0;
  return {
    commonName: registry.canonicalCommonName,
    scientificName: registry.canonicalScientificName,
    pronunciation: registry.canonicalPronunciation,
    updatedAt: registry.canonicalNameUpdatedAt,
    publicState: getNamingPublicState({
      canonicalCommonName: registry.canonicalCommonName,
      hasPendingProposal: hasPending,
    }),
  };
}

export async function getPublicNameHistory(registryEntryId: string): Promise<PublicNameHistoryEntry[]> {
  const rows = await prisma.xenobiologyNameHistory.findMany({
    where: { registryEntryId },
    orderBy: { effectiveAt: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    commonName: row.commonName,
    scientificName: row.scientificName,
    pronunciation: row.pronunciation,
    effectiveAt: row.effectiveAt,
    supersededAt: row.supersededAt,
  }));
}

export async function getNamingContextForRegistry(registryEntryId: string, viewerId?: string) {
  const registry = await prisma.xenobiologyRegistryEntry.findUnique({
    where: { id: registryEntryId },
    include: {
      discoveryClaim: true,
      namingProposals: {
        where: { status: "PENDING" },
        take: 1,
      },
      nameHistory: { orderBy: { effectiveAt: "desc" }, take: 20 },
    },
  });
  if (!registry) return null;

  const pendingProposal = registry.namingProposals[0] ?? null;
  const eligible = viewerId ? await isNamingEligible(viewerId, registry.id) : false;
  const discoverer = registry.discoveryClaim
    ? await getDiscovererPublicDisplay(registry.discoveryClaim.discovererId)
    : null;

  const viewerProposal =
    viewerId && eligible
      ? await prisma.xenobiologyNamingProposal.findFirst({
          where: { registryEntryId: registry.id, proposerId: viewerId, status: "PENDING" },
        })
      : null;

  const lastRejected =
    viewerId && eligible
      ? await prisma.xenobiologyNamingProposal.findFirst({
          where: { registryEntryId: registry.id, proposerId: viewerId, status: "REJECTED" },
          orderBy: { reviewedAt: "desc" },
        })
      : null;

  return {
    registryEntryId: registry.id,
    fullFingerprint: registry.fullFingerprint,
    displayFingerprint: registry.displayFingerprint,
    entityType: entityTypeFromPrisma(registry.entityType),
    canonical: toPublicCanonicalName({
      canonicalCommonName: registry.canonicalCommonName,
      canonicalScientificName: registry.canonicalScientificName,
      canonicalPronunciation: registry.canonicalPronunciation,
      canonicalNameUpdatedAt: registry.canonicalNameUpdatedAt,
      namingProposals: pendingProposal ? [{ id: pendingProposal.id }] : [],
    }),
    discoverer,
    eligible,
    pendingProposal: pendingProposal
      ? {
          id: pendingProposal.id,
          status: pendingProposal.status,
          submittedAt: pendingProposal.submittedAt,
          isOwn: pendingProposal.proposerId === viewerId,
        }
      : null,
    viewerProposal,
    lastRejected,
    nameHistory: registry.nameHistory.map((row) => ({
      id: row.id,
      commonName: row.commonName,
      scientificName: row.scientificName,
      pronunciation: row.pronunciation,
      effectiveAt: row.effectiveAt,
      supersededAt: row.supersededAt,
    })),
  };
}

export async function listMyNamingClaims(userId: string) {
  const claims = await prisma.xenobiologyDiscoveryClaim.findMany({
    where: { discovererId: userId },
    orderBy: { registeredAt: "desc" },
    include: {
      registryEntry: {
        include: {
          namingProposals: {
            where: { status: "PENDING" },
            take: 1,
          },
          publications: {
            where: { state: "PUBLISHED" },
            take: 1,
          },
        },
      },
    },
  });

  return Promise.all(
    claims
      .filter((claim) => claim.registryEntry.publications.length > 0)
      .map(async (claim) => {
        const registry = claim.registryEntry;
        const pending = registry.namingProposals[0] ?? null;
        const lastRejected = await prisma.xenobiologyNamingProposal.findFirst({
          where: { registryEntryId: registry.id, proposerId: userId, status: "REJECTED" },
          orderBy: { reviewedAt: "desc" },
        });
        const lastWithdrawn = await prisma.xenobiologyNamingProposal.findFirst({
          where: { registryEntryId: registry.id, proposerId: userId, status: "WITHDRAWN" },
          orderBy: { updatedAt: "desc" },
        });
        const canonical = toPublicCanonicalName({
          canonicalCommonName: registry.canonicalCommonName,
          canonicalScientificName: registry.canonicalScientificName,
          canonicalPronunciation: registry.canonicalPronunciation,
          canonicalNameUpdatedAt: registry.canonicalNameUpdatedAt,
          namingProposals: registry.namingProposals,
        });

        let claimStatus: "named" | "pending" | "rejected" | "unnamed" | "withdrawn" = "unnamed";
        let actionRequired = false;
        if (canonical.publicState === "named") {
          claimStatus = "named";
        } else if (pending) {
          claimStatus = "pending";
        } else if (lastRejected) {
          claimStatus = "rejected";
          actionRequired = true;
        } else if (lastWithdrawn) {
          claimStatus = "withdrawn";
          actionRequired = true;
        } else {
          actionRequired = true;
        }

        return {
          registryEntryId: registry.id,
          fullFingerprint: registry.fullFingerprint,
          displayFingerprint: registry.displayFingerprint,
          entityType: entityTypeFromPrisma(registry.entityType),
          registeredAt: claim.registeredAt,
          publicTitle: registry.publications[0]?.publicTitle ?? "Published discovery",
          canonical,
          claimStatus,
          actionRequired,
          pendingProposal: pending
            ? {
                id: pending.id,
                commonName: pending.commonName,
                scientificName: pending.scientificName,
                submittedAt: pending.submittedAt,
              }
            : null,
          pendingProposalId: pending?.id ?? null,
          lastRejected: lastRejected
            ? {
                commonName: lastRejected.commonName,
                reasonCategory: lastRejected.rejectionReason,
                reviewedAt: lastRejected.reviewedAt,
              }
            : null,
        };
      }),
  );
}

export async function getNamingModerationQueue(input: {
  status?: "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN";
  entityType?: string;
  limit?: number;
}) {
  const rows = await prisma.xenobiologyNamingProposal.findMany({
    where: {
      ...(input.status ? { status: input.status } : {}),
      ...(input.entityType
        ? { registryEntry: { entityType: input.entityType as never } }
        : {}),
    },
    include: {
      registryEntry: { include: { discoveryClaim: true } },
      proposer: { select: { id: true, name: true, character: { select: { callsign: true, isPublic: true } } } },
    },
    orderBy: input.status === "PENDING" ? { submittedAt: "asc" } : { reviewedAt: "desc" },
    take: input.limit ?? 50,
  });

  return Promise.all(
    rows.map(async (row) => ({
      ...row,
      discoverer: row.registryEntry.discoveryClaim
        ? await getDiscovererPublicDisplay(row.registryEntry.discoveryClaim.discovererId)
        : null,
    })),
  );
}

export async function getUnnamedPublicDiscoveries(limit = 12) {
  const rows = await prisma.xenobiologyRegistryEntry.findMany({
    where: {
      canonicalCommonName: null,
      publications: { some: { state: "PUBLISHED" } },
      namingProposals: { none: { status: "PENDING" } },
    },
    include: {
      discoveryClaim: true,
      publications: {
        where: { state: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return Promise.all(
    rows.map(async (row) => ({
      registryEntryId: row.id,
      fullFingerprint: row.fullFingerprint,
      displayFingerprint: row.displayFingerprint,
      entityType: entityTypeFromPrisma(row.entityType),
      publicTitle: row.publications[0]?.publicTitle ?? "Unnamed Signal",
      discoverer: row.discoveryClaim
        ? await getDiscovererPublicDisplay(row.discoveryClaim.discovererId)
        : null,
    })),
  );
}

export async function getRecentlyNamedDiscoveries(limit = 12) {
  const rows = await prisma.xenobiologyNameHistory.findMany({
    where: { supersededAt: null },
    orderBy: { effectiveAt: "desc" },
    take: limit,
    include: {
      registryEntry: {
        include: { discoveryClaim: true },
      },
    },
  });

  return Promise.all(
    rows.map(async (row) => ({
      registryEntryId: row.registryEntryId,
      fullFingerprint: row.registryEntry.fullFingerprint,
      displayFingerprint: row.registryEntry.displayFingerprint,
      entityType: entityTypeFromPrisma(row.registryEntry.entityType),
      commonName: row.commonName,
      effectiveAt: row.effectiveAt,
      discoverer: row.registryEntry.discoveryClaim
        ? await getDiscovererPublicDisplay(row.registryEntry.discoveryClaim.discovererId)
        : null,
    })),
  );
}
