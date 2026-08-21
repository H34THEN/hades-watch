import { prisma } from "@/lib/prisma";
import { entityTypeFromPrisma } from "@/lib/xenobiology/enums";
import { getDiscovererPublicDisplay } from "@/lib/xenobiology/discoverer-display";
import { toPublicCanonicalName } from "@/lib/xenobiology/naming/queries";

export type XenobiologyDossierStats = {
  firstDiscoveries: number;
  namedDiscoveries: number;
  publicObservations: number;
  faunaCataloged: number;
  floraCataloged: number;
  biomesCharted: number;
  planetsSurveyed: number;
  ecosystemsRecorded: number;
  cladesRecorded: number;
};

export type XenobiologyDossierDiscovery = {
  registryEntryId: string;
  fullFingerprint: string;
  displayFingerprint: string;
  entityType: string;
  registeredAt: Date;
  canonicalCommonName: string | null;
  publicState: string;
  compendiumHref: string;
};

export type XenobiologyDossierObservation = {
  publicationId: string;
  registryEntryId: string;
  fullFingerprint: string;
  displayFingerprint: string;
  entityType: string;
  publicTitle: string;
  publishedAt: Date;
  isFirstDiscovery: boolean;
  compendiumHref: string;
};

export async function getXenobiologyDossierForUser(userId: string) {
  const claims = await prisma.xenobiologyDiscoveryClaim.findMany({
    where: { discovererId: userId },
    include: {
      registryEntry: {
        include: {
          namingProposals: { where: { status: "PENDING" }, take: 1 },
          publications: { where: { state: "PUBLISHED" }, take: 1 },
        },
      },
    },
    orderBy: { registeredAt: "desc" },
  });

  const publications = await prisma.xenobiologyPublication.findMany({
    where: { publisherId: userId, state: "PUBLISHED" },
    include: {
      registryEntry: {
        include: {
          discoveryClaim: true,
          namingProposals: { where: { status: "PENDING" }, take: 1 },
        },
      },
    },
    orderBy: { publishedAt: "desc" },
  });

  const publicClaims = claims.filter((claim) => claim.registryEntry.publications.length > 0);

  const firstDiscoveries: XenobiologyDossierDiscovery[] = publicClaims.map((claim) => {
    const canonical = toPublicCanonicalName({
      canonicalCommonName: claim.registryEntry.canonicalCommonName,
      canonicalScientificName: claim.registryEntry.canonicalScientificName,
      canonicalPronunciation: claim.registryEntry.canonicalPronunciation,
      canonicalNameUpdatedAt: claim.registryEntry.canonicalNameUpdatedAt,
      namingProposals: claim.registryEntry.namingProposals,
    });
    return {
      registryEntryId: claim.registryEntryId,
      fullFingerprint: claim.registryEntry.fullFingerprint,
      displayFingerprint: claim.registryEntry.displayFingerprint,
      entityType: entityTypeFromPrisma(claim.registryEntry.entityType),
      registeredAt: claim.registeredAt,
      canonicalCommonName: canonical.commonName,
      publicState: canonical.publicState,
      compendiumHref: `/compendium/specimen/${claim.registryEntry.fullFingerprint}`,
    };
  });

  const observations: XenobiologyDossierObservation[] = publications.map((pub) => ({
    publicationId: pub.id,
    registryEntryId: pub.registryEntryId,
    fullFingerprint: pub.registryEntry.fullFingerprint,
    displayFingerprint: pub.registryEntry.displayFingerprint,
    entityType: entityTypeFromPrisma(pub.entityType),
    publicTitle: pub.publicTitle,
    publishedAt: pub.publishedAt ?? pub.createdAt,
    isFirstDiscovery: pub.registryEntry.discoveryClaim?.discovererId === userId,
    compendiumHref: `/compendium/specimen/${pub.registryEntry.fullFingerprint}`,
  }));

  const countByType = (type: string) =>
    firstDiscoveries.filter((item) => item.entityType === type).length;

  const stats: XenobiologyDossierStats = {
    firstDiscoveries: firstDiscoveries.length,
    namedDiscoveries: firstDiscoveries.filter((item) => item.canonicalCommonName).length,
    publicObservations: observations.length,
    faunaCataloged: countByType("fauna"),
    floraCataloged: countByType("flora"),
    biomesCharted: countByType("biome"),
    planetsSurveyed: countByType("planet"),
    ecosystemsRecorded: countByType("ecosystem"),
    cladesRecorded: countByType("clade"),
  };

  return {
    stats,
    firstDiscoveries: firstDiscoveries.slice(0, 24),
    namedDiscoveries: firstDiscoveries.filter((item) => item.canonicalCommonName).slice(0, 24),
    observations: observations.slice(0, 24),
    discovererDisplay: await getDiscovererPublicDisplay(userId),
  };
}
