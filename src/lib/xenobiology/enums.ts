import type {
  XenobiologyDiscoverySource,
  XenobiologyEntityType,
  XenobiologyVisibility,
} from "@/lib/xenobiology/types";
import type {
  XenobiologyDiscoverySource as PrismaDiscoverySource,
  XenobiologyEntityType as PrismaEntityType,
  XenobiologyVisibility as PrismaVisibility,
} from "@/generated/prisma/client";

const ENTITY_TO_PRISMA: Record<XenobiologyEntityType, PrismaEntityType> = {
  fauna: "FAUNA",
  flora: "FLORA",
  biome: "BIOME",
  planet: "PLANET",
  ecosystem: "ECOSYSTEM",
  clade: "CLADE",
};

const ENTITY_FROM_PRISMA: Record<PrismaEntityType, XenobiologyEntityType> = {
  FAUNA: "fauna",
  FLORA: "flora",
  BIOME: "biome",
  PLANET: "planet",
  ECOSYSTEM: "ecosystem",
  CLADE: "clade",
};

const VISIBILITY_TO_PRISMA: Record<XenobiologyVisibility, PrismaVisibility> = {
  private: "PRIVATE",
  unlisted: "UNLISTED",
  public: "PUBLIC",
};

const VISIBILITY_FROM_PRISMA: Record<PrismaVisibility, XenobiologyVisibility> = {
  PRIVATE: "private",
  UNLISTED: "unlisted",
  PUBLIC: "public",
};

const SOURCE_TO_PRISMA: Record<XenobiologyDiscoverySource, PrismaDiscoverySource> = {
  workshop: "WORKSHOP",
  field_encounter: "FIELD_ENCOUNTER",
};

const SOURCE_FROM_PRISMA: Record<PrismaDiscoverySource, XenobiologyDiscoverySource> = {
  WORKSHOP: "workshop",
  FIELD_ENCOUNTER: "field_encounter",
};

export function entityTypeToPrisma(value: XenobiologyEntityType): PrismaEntityType {
  return ENTITY_TO_PRISMA[value];
}

export function entityTypeFromPrisma(value: PrismaEntityType): XenobiologyEntityType {
  return ENTITY_FROM_PRISMA[value];
}

export function visibilityToPrisma(value: XenobiologyVisibility): PrismaVisibility {
  return VISIBILITY_TO_PRISMA[value];
}

export function visibilityFromPrisma(value: PrismaVisibility): XenobiologyVisibility {
  return VISIBILITY_FROM_PRISMA[value];
}

export function discoverySourceToPrisma(value: XenobiologyDiscoverySource): PrismaDiscoverySource {
  return SOURCE_TO_PRISMA[value];
}

export function discoverySourceFromPrisma(value: PrismaDiscoverySource): XenobiologyDiscoverySource {
  return SOURCE_FROM_PRISMA[value];
}

export function entityTypeLabel(value: XenobiologyEntityType): string {
  const labels: Record<XenobiologyEntityType, string> = {
    fauna: "Fauna",
    flora: "Flora",
    biome: "Biome",
    planet: "Planet",
    ecosystem: "Ecosystem",
    clade: "Clade",
  };
  return labels[value];
}
