"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import { normalizeCastRunes } from "@/lib/arcane-tools/sigilvein/casting";
import { generateReadingSummary } from "@/lib/arcane-tools/sigilvein/summary";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function revalidateSigilvein() {
  for (const p of [
    "/arcane-tools/sigilvein",
    "/arcane-tools/sigilvein/ledger",
    "/arcane-tools/sigilvein/read",
  ]) {
    revalidatePath(p);
  }
}

export async function saveSigilveinReading(
  reading: SigilveinReadingPayload,
  journalNotes?: string,
): Promise<ActionResult<{ readingId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const summary = reading.summary ?? generateReadingSummary(reading);
  const castRunes = normalizeCastRunes(reading.castRunes);

  const row = await prisma.sigilveinReading.create({
    data: {
      userId: auth.id,
      spreadSlug: reading.spreadSlug,
      spreadTitle: reading.spreadTitle,
      castMode: reading.castMode,
      shadowMode: reading.shadowMode,
      displayMode: reading.displayMode,
      question: reading.question ?? null,
      intention: reading.intention ?? null,
      castRunes,
      summary,
      journalNotes: journalNotes?.trim() || null,
      isPrivate: true,
    },
  });

  revalidateSigilvein();
  return { ok: true, data: { readingId: row.id } };
}

export async function updateSigilveinReadingNotes(
  readingId: string,
  journalNotes: string,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.sigilveinReading.findFirst({
    where: { id: readingId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Reading not found." };

  await prisma.sigilveinReading.update({
    where: { id: readingId },
    data: { journalNotes: journalNotes.trim() || null },
  });

  revalidateSigilvein();
  revalidatePath(`/arcane-tools/sigilvein/reading/${readingId}`);
  return { ok: true };
}

export async function deleteSigilveinReading(readingId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.sigilveinReading.findFirst({
    where: { id: readingId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Reading not found." };

  await prisma.sigilveinReading.update({
    where: { id: readingId },
    data: { deletedAt: new Date() },
  });

  revalidateSigilvein();
  return { ok: true };
}
