import type { SigilveinReading } from "@/generated/prisma/client";
import type { SigilveinCastRune, SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { normalizeCastRunes } from "@/lib/arcane-tools/sigilvein/casting";
import { prisma } from "@/lib/prisma";

export async function getSigilveinReadingForUser(userId: string, readingId: string) {
  return prisma.sigilveinReading.findFirst({
    where: { id: readingId, userId, deletedAt: null },
  });
}

export async function listSigilveinReadingsForUser(userId: string, limit = 50) {
  return prisma.sigilveinReading.findMany({
    where: { userId, deletedAt: null, isPrivate: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export function sigilveinReadingToPayload(row: SigilveinReading): SigilveinReadingPayload {
  return {
    spreadSlug: row.spreadSlug,
    spreadTitle: row.spreadTitle,
    castMode: row.castMode as SigilveinReadingPayload["castMode"],
    shadowMode: row.shadowMode as SigilveinReadingPayload["shadowMode"],
    displayMode: row.displayMode as SigilveinReadingPayload["displayMode"],
    question: row.question ?? undefined,
    intention: row.intention ?? undefined,
    castRunes: normalizeCastRunes(row.castRunes as SigilveinCastRune[]),
    summary: row.summary ?? undefined,
    generatedAt: row.createdAt.toISOString(),
  };
}
