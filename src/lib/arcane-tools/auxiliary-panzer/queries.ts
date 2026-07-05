import type { AuxiliaryPanzerCharacter } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type CharacterListQuery = {
  search?: string;
  className?: string;
  speciesName?: string;
  buildStatus?: string;
  includeArchived?: boolean;
};

export async function listAuxiliaryPanzerCharacters(userId: string, query: CharacterListQuery = {}) {
  const where: Record<string, unknown> = {
    userId,
    deletedAt: null,
    isArchived: query.includeArchived ? undefined : false,
  };
  if (query.buildStatus && query.buildStatus !== "all") where.buildStatus = query.buildStatus;
  if (query.className) where.className = { contains: query.className, mode: "insensitive" };
  if (query.speciesName) where.speciesName = { contains: query.speciesName, mode: "insensitive" };
  if (query.search?.trim()) {
    where.characterName = { contains: query.search.trim(), mode: "insensitive" };
  }

  return prisma.auxiliaryPanzerCharacter.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
}

export async function getAuxiliaryPanzerCharacter(userId: string, characterId: string) {
  return prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId, deletedAt: null },
  });
}

export async function countAuxiliaryPanzerCharacters(userId: string) {
  return prisma.auxiliaryPanzerCharacter.count({
    where: { userId, deletedAt: null, isArchived: false },
  });
}

export type AuxiliaryPanzerCharacterRow = AuxiliaryPanzerCharacter;
