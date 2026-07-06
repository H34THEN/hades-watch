import type { SigilveinReading } from "@/generated/prisma/client";
import type { SigilveinCastRune, SigilveinLedgerReading, SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { normalizeCastRunes } from "@/lib/arcane-tools/sigilvein/casting";
import { parseSigilveinTags } from "@/lib/arcane-tools/sigilvein/tags";
import { prisma } from "@/lib/prisma";

export async function getSigilveinReadingForUser(userId: string, readingId: string) {
  return prisma.sigilveinReading.findFirst({
    where: { id: readingId, userId, deletedAt: null },
  });
}

export async function listSigilveinReadingsForUser(userId: string, limit = 200) {
  return prisma.sigilveinReading.findMany({
    where: { userId, deletedAt: null, isPrivate: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function findTodayDailySavedReading(userId: string, localDate: string) {
  const start = new Date(`${localDate}T00:00:00`);
  const end = new Date(`${localDate}T23:59:59.999`);
  return prisma.sigilveinReading.findFirst({
    where: {
      userId,
      deletedAt: null,
      castMode: "daily_seeded",
      createdAt: { gte: start, lte: end },
    },
    orderBy: { createdAt: "desc" },
  });
}

export function sigilveinReadingToPayload(row: SigilveinReading): SigilveinReadingPayload {
  return {
    spreadSlug: row.spreadSlug,
    spreadTitle: row.spreadTitle,
    castMode: row.castMode as SigilveinReadingPayload["castMode"],
    shadowMode: row.shadowMode as SigilveinReadingPayload["shadowMode"],
    displayMode: row.displayMode as SigilveinReadingPayload["displayMode"],
    themeSlug: row.themeSlug ?? undefined,
    question: row.question ?? undefined,
    intention: row.intention ?? undefined,
    castRunes: normalizeCastRunes(row.castRunes as SigilveinCastRune[]),
    summary: row.summary ?? undefined,
    generatedAt: row.createdAt.toISOString(),
  };
}

export function sigilveinReadingToLedger(row: SigilveinReading): SigilveinLedgerReading {
  return {
    id: row.id,
    spreadSlug: row.spreadSlug,
    spreadTitle: row.spreadTitle,
    castMode: row.castMode,
    shadowMode: row.shadowMode,
    displayMode: row.displayMode,
    themeSlug: row.themeSlug,
    question: row.question,
    intention: row.intention,
    castRunes: normalizeCastRunes(row.castRunes as SigilveinCastRune[]),
    summary: row.summary,
    journalNotes: row.journalNotes,
    tags: parseSigilveinTags(row.tags),
    createdAt: row.createdAt.toISOString(),
  };
}
