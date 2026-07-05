import type { OracleReading } from "@/generated/prisma/client";
import type { DrawnOracleCard, OracleReadingPayload } from "@/lib/arcane-tools/0rvcl3-types";
import { normalizeReadingCards } from "@/lib/arcane-tools/0rvcl3-reading";
import { prisma } from "@/lib/prisma";

export async function getOracleReadingForUser(userId: string, readingId: string) {
  return prisma.oracleReading.findFirst({
    where: { id: readingId, userId, deletedAt: null },
  });
}

export async function listOracleReadingsForUser(userId: string, limit = 50) {
  return prisma.oracleReading.findMany({
    where: { userId, deletedAt: null, saved: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export function oracleReadingToPayload(row: OracleReading): OracleReadingPayload {
  return {
    deckSlug: row.deckSlug,
    spreadSlug: row.spreadSlug,
    spreadTitle: row.spreadTitle,
    question: row.question ?? undefined,
    reversalMode: row.reversalMode as OracleReadingPayload["reversalMode"],
    renderMode: row.renderMode as OracleReadingPayload["renderMode"],
    cards: normalizeReadingCards(row.cards as DrawnOracleCard[]),
    generatedAt: row.createdAt.toISOString(),
  };
}
