import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { entityTypeFromPrisma, entityTypeToPrisma } from "@/lib/xenobiology/enums";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";
import { getDiscovererPublicDisplay } from "@/lib/xenobiology/discoverer-display";
import { toPublicCanonicalName } from "@/lib/xenobiology/naming/queries";
import type { PublicCanonicalName } from "@/lib/xenobiology/naming/types";

const PUBLIC_PUBLICATION_INCLUDE = {
  registryEntry: {
    include: {
      discoveryClaim: true,
      namingProposals: { where: { status: "PENDING" as const }, take: 1 },
    },
  },
  publisher: {
    select: {
      id: true,
      name: true,
      character: { select: { callsign: true, isPublic: true } },
    },
  },
} satisfies Prisma.XenobiologyPublicationInclude;

export type PublicCompendiumCard = {
  publicationId: string;
  registryEntryId: string;
  fullFingerprint: string;
  displayFingerprint: string;
  entityType: XenobiologyEntityType;
  publicTitle: string;
  publicSummary: string | null;
  publicFieldNote: string | null;
  discoverySource: string;
  publishedAt: Date;
  canonical: PublicCanonicalName;
  firstDiscoverer: Awaited<ReturnType<typeof getDiscovererPublicDisplay>> | null;
  isFirstDiscovererPublication: boolean;
};

async function toPublicCard(
  publication: Prisma.XenobiologyPublicationGetPayload<{ include: typeof PUBLIC_PUBLICATION_INCLUDE }>,
): Promise<PublicCompendiumCard> {
  const claim = publication.registryEntry.discoveryClaim;
  const firstDiscoverer = claim ? await getDiscovererPublicDisplay(claim.discovererId) : null;

  return {
    publicationId: publication.id,
    registryEntryId: publication.registryEntryId,
    fullFingerprint: publication.registryEntry.fullFingerprint,
    displayFingerprint: publication.registryEntry.displayFingerprint,
    entityType: entityTypeFromPrisma(publication.entityType),
    publicTitle: publication.publicTitle,
    publicSummary: publication.publicSummary,
    publicFieldNote: publication.publicFieldNote,
    discoverySource: publication.registryEntry.discoverySource.toLowerCase(),
    publishedAt: publication.publishedAt ?? publication.createdAt,
    canonical: toPublicCanonicalName({
      canonicalCommonName: publication.registryEntry.canonicalCommonName,
      canonicalScientificName: publication.registryEntry.canonicalScientificName,
      canonicalPronunciation: publication.registryEntry.canonicalPronunciation,
      canonicalNameUpdatedAt: publication.registryEntry.canonicalNameUpdatedAt,
      namingProposals: publication.registryEntry.namingProposals,
    }),
    firstDiscoverer,
    isFirstDiscovererPublication: claim?.discovererId === publication.publisherId,
  };
}

export async function getPublicCompendiumRecords(input: {
  entityType?: XenobiologyEntityType;
  limit?: number;
  cursor?: string;
}): Promise<{ items: PublicCompendiumCard[]; nextCursor: string | null }> {
  const limit = Math.min(input.limit ?? 24, 50);
  const where: Prisma.XenobiologyPublicationWhereInput = {
    state: "PUBLISHED",
    ...(input.entityType ? { entityType: entityTypeToPrisma(input.entityType) } : {}),
  };

  const rows = await prisma.xenobiologyPublication.findMany({
    where,
    include: PUBLIC_PUBLICATION_INCLUDE,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(input.cursor
      ? {
          cursor: { id: input.cursor },
          skip: 1,
        }
      : {}),
  });

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const items = await Promise.all(page.map(toPublicCard));

  return {
    items,
    nextCursor: hasMore ? page[page.length - 1]?.id ?? null : null,
  };
}

export async function getLatestFirstDiscoveries(limit = 8): Promise<PublicCompendiumCard[]> {
  const claims = await prisma.xenobiologyDiscoveryClaim.findMany({
    orderBy: { registeredAt: "desc" },
    take: limit,
    include: {
      registryEntry: {
        include: {
          publications: {
            where: { state: "PUBLISHED" },
            orderBy: { publishedAt: "desc" },
            take: 1,
            include: PUBLIC_PUBLICATION_INCLUDE,
          },
          discoveryClaim: true,
        },
      },
    },
  });

  const cards: PublicCompendiumCard[] = [];
  for (const claim of claims) {
    const publication = claim.registryEntry.publications[0];
    if (!publication) continue;
    cards.push(await toPublicCard(publication));
  }
  return cards;
}

export async function getPublicRegistryDetail(fullFingerprint: string) {
  if (!/^[0-9a-f]{64}$/.test(fullFingerprint)) return null;

  const registry = await prisma.xenobiologyRegistryEntry.findFirst({
    where: { fullFingerprint },
    include: {
      discoveryClaim: true,
      namingProposals: { where: { status: "PENDING" }, take: 1 },
      nameHistory: { orderBy: { effectiveAt: "desc" } },
      publications: {
        where: { state: "PUBLISHED" },
        include: PUBLIC_PUBLICATION_INCLUDE,
        orderBy: { publishedAt: "desc" },
      },
    },
  });

  if (!registry) return null;

  const firstDiscoverer = registry.discoveryClaim
    ? await getDiscovererPublicDisplay(registry.discoveryClaim.discovererId)
    : null;

  const observations = await Promise.all(registry.publications.map(toPublicCard));
  const canonical = toPublicCanonicalName({
    canonicalCommonName: registry.canonicalCommonName,
    canonicalScientificName: registry.canonicalScientificName,
    canonicalPronunciation: registry.canonicalPronunciation,
    canonicalNameUpdatedAt: registry.canonicalNameUpdatedAt,
    namingProposals: registry.namingProposals,
  });

  return {
    registryEntryId: registry.id,
    fullFingerprint: registry.fullFingerprint,
    displayFingerprint: registry.displayFingerprint,
    entityType: entityTypeFromPrisma(registry.entityType),
    identitySchemaVersion: registry.identitySchemaVersion,
    identityPayload: registry.identityPayload as Record<string, unknown>,
    discoverySource: registry.discoverySource.toLowerCase(),
    registeredAt: registry.discoveryClaim?.registeredAt ?? registry.createdAt,
    firstDiscoverer,
    canonical,
    nameHistory: registry.nameHistory.map((row) => ({
      id: row.id,
      commonName: row.commonName,
      scientificName: row.scientificName,
      pronunciation: row.pronunciation,
      effectiveAt: row.effectiveAt,
      supersededAt: row.supersededAt,
    })),
    observations,
  };
}

export async function resolvePublicRegistry(fullFingerprint: string) {
  const detail = await getPublicRegistryDetail(fullFingerprint);
  if (!detail) return null;
  return {
    registryEntryId: detail.registryEntryId,
    fullFingerprint: detail.fullFingerprint,
    displayFingerprint: detail.displayFingerprint,
    entityType: detail.entityType,
    registeredAt: detail.registeredAt,
    firstDiscoverer: detail.firstDiscoverer,
    hasActivePublications: detail.observations.length > 0,
  };
}

export async function getDiscovererSummaries(limit = 12) {
  const claims = await prisma.xenobiologyDiscoveryClaim.findMany({
    orderBy: { registeredAt: "desc" },
    take: limit,
    select: { discovererId: true, registeredAt: true },
  });

  const unique = new Map<string, Date>();
  for (const claim of claims) {
    if (!unique.has(claim.discovererId)) unique.set(claim.discovererId, claim.registeredAt);
  }

  return Promise.all(
    [...unique.entries()].map(async ([userId, registeredAt]) => ({
      ...(await getDiscovererPublicDisplay(userId)),
      firstRegisteredAt: registeredAt,
    })),
  );
}
