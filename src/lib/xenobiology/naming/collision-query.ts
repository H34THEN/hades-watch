import { prisma } from "@/lib/prisma";
import { entityTypeFromPrisma } from "@/lib/xenobiology/enums";
import type { NamingCollisionMatch } from "@/lib/xenobiology/naming/types";

export async function findPotentialNameCollisions(input: {
  commonNameNormalized: string;
  scientificNameNormalized?: string | null;
  excludeRegistryEntryId?: string;
}): Promise<NamingCollisionMatch[]> {
  const orFilters = [
    { canonicalCommonNameNormalized: input.commonNameNormalized },
    ...(input.scientificNameNormalized
      ? [{ canonicalScientificNameNormalized: input.scientificNameNormalized }]
      : []),
  ];

  const rows = await prisma.xenobiologyRegistryEntry.findMany({
    where: {
      ...(input.excludeRegistryEntryId ? { id: { not: input.excludeRegistryEntryId } } : {}),
      OR: orFilters,
      publications: { some: { state: "PUBLISHED" } },
    },
    select: {
      id: true,
      fullFingerprint: true,
      displayFingerprint: true,
      canonicalCommonName: true,
      entityType: true,
    },
    take: 10,
  });

  return rows.map((row) => ({
    registryEntryId: row.id,
    fullFingerprint: row.fullFingerprint,
    displayFingerprint: row.displayFingerprint,
    canonicalCommonName: row.canonicalCommonName,
    entityType: entityTypeFromPrisma(row.entityType),
  }));
}
