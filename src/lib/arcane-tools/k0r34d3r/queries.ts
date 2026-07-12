import { prisma } from "@/lib/prisma";
import type {
  K0R34D3RReadingItemDetail,
  K0R34D3RReadingItemSummary,
  K0R34D3RSourceType,
} from "@/lib/arcane-tools/k0r34d3r/types";
import { K0R34D3R_MAX_SAVED_ITEMS, K0R34D3R_SHELF_FULL } from "@/lib/arcane-tools/k0r34d3r/types";

function toSummary(item: {
  id: string;
  title: string;
  sourceType: string;
  sourceUrl: string | null;
  wordCount: number;
  characterCount: number;
  currentChunkIndex: number;
  textPreview: string | null;
  createdAt: Date;
  updatedAt: Date;
}): K0R34D3RReadingItemSummary {
  return {
    id: item.id,
    title: item.title,
    sourceType: item.sourceType as K0R34D3RSourceType,
    sourceUrl: item.sourceUrl,
    wordCount: item.wordCount,
    characterCount: item.characterCount,
    currentChunkIndex: item.currentChunkIndex,
    textPreview: item.textPreview,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

export async function getK0R34D3RActiveItemCount(userId: string): Promise<number> {
  return prisma.k0R34D3RReadingItem.count({
    where: { userId, deletedAt: null },
  });
}

export async function assertK0R34D3RShelfCapacity(userId: string): Promise<void> {
  const count = await getK0R34D3RActiveItemCount(userId);
  if (count >= K0R34D3R_MAX_SAVED_ITEMS) {
    throw new Error(K0R34D3R_SHELF_FULL);
  }
}

export async function listK0R34D3RItems(userId: string): Promise<K0R34D3RReadingItemSummary[]> {
  const items = await prisma.k0R34D3RReadingItem.findMany({
    where: { userId, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      sourceType: true,
      sourceUrl: true,
      wordCount: true,
      characterCount: true,
      currentChunkIndex: true,
      textPreview: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return items.map(toSummary);
}

export async function getK0R34D3RItemForUser(
  userId: string,
  itemId: string,
): Promise<K0R34D3RReadingItemDetail | null> {
  const item = await prisma.k0R34D3RReadingItem.findFirst({
    where: { id: itemId, userId, deletedAt: null },
  });
  if (!item) return null;
  return {
    ...toSummary(item),
    extractedText: item.extractedText,
  };
}
