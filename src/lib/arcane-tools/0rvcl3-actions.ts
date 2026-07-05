"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import type { OracleReadingPayload } from "@/lib/arcane-tools/0rvcl3-types";
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function revalidateOrvcl3() {
  for (const p of [
    "/arcane-tools/0rvcl3",
    "/arcane-tools/0rvcl3/history",
    "/arcane-tools/0rvcl3/read",
  ]) {
    revalidatePath(p);
  }
}

export async function saveOracleReading(
  reading: OracleReadingPayload,
  notes?: string,
): Promise<ActionResult<{ readingId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const row = await prisma.oracleReading.create({
    data: {
      userId: auth.id,
      deckSlug: reading.deckSlug,
      spreadSlug: reading.spreadSlug,
      spreadTitle: reading.spreadTitle,
      question: reading.question ?? null,
      reversalMode: reading.reversalMode,
      renderMode: reading.renderMode,
      cards: reading.cards,
      notes: notes?.trim() || null,
      saved: true,
      privateLocked: true,
    },
  });

  revalidateOrvcl3();
  return { ok: true, data: { readingId: row.id } };
}

export async function updateOracleReadingNotes(
  readingId: string,
  notes: string,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.oracleReading.findFirst({
    where: { id: readingId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Reading not found." };

  await prisma.oracleReading.update({
    where: { id: readingId },
    data: { notes: notes.trim() || null },
  });

  revalidateOrvcl3();
  revalidatePath(`/arcane-tools/0rvcl3/read/${readingId}`);
  return { ok: true };
}

export async function deleteOracleReading(readingId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.oracleReading.findFirst({
    where: { id: readingId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Reading not found." };

  await prisma.oracleReading.update({
    where: { id: readingId },
    data: { deletedAt: new Date() },
  });

  revalidateOrvcl3();
  return { ok: true };
}
