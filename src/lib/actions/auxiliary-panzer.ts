"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import type { AuxiliaryPanzerExportOptions, AuxiliaryPanzerSessionNote } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { draftToPrismaData, rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";
import { validateCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/validation";
import { exportCharacterJson, exportCharacterMarkdown } from "@/lib/arcane-tools/auxiliary-panzer/exports";
import { randomizeCharacter } from "@/lib/arcane-tools/auxiliary-panzer/randomizer";
import { applyLevelUp, type LevelUpInput } from "@/lib/arcane-tools/auxiliary-panzer/level-up";
import { nextAuxiliaryPanzerId } from "@/lib/arcane-tools/auxiliary-panzer/client-utils";
import type { AuxiliaryPanzerRandomBuildConfig } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function revalidatePanzer(characterId?: string) {
  for (const p of [
    "/arcane-tools/auxiliary-panzer",
    "/arcane-tools/auxiliary-panzer/characters",
    "/arcane-tools/auxiliary-panzer/builder",
  ]) {
    revalidatePath(p);
  }
  if (characterId) {
    revalidatePath(`/arcane-tools/auxiliary-panzer/characters/${characterId}`);
    revalidatePath(`/arcane-tools/auxiliary-panzer/characters/${characterId}/play`);
    revalidatePath(`/arcane-tools/auxiliary-panzer/characters/${characterId}/level-up`);
    revalidatePath(`/arcane-tools/auxiliary-panzer/characters/${characterId}/notes`);
    revalidatePath(`/arcane-tools/auxiliary-panzer/characters/${characterId}/print`);
  }
}

export async function createAuxiliaryPanzerCharacterAction(
  draft: AuxiliaryPanzerCharacterDraft,
): Promise<ActionResult<{ characterId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const validation = validateCharacterDraft(draft, "draft");
  if (!validation.ok) return { ok: false, error: validation.errors[0]?.message ?? "Invalid draft." };

  const row = await prisma.auxiliaryPanzerCharacter.create({
    data: draftToPrismaData(draft, auth.id),
  });

  revalidatePanzer();
  return { ok: true, data: { characterId: row.id } };
}

export async function updateAuxiliaryPanzerCharacterAction(
  characterId: string,
  draft: AuxiliaryPanzerCharacterDraft,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  const mode = draft.buildStatus === "complete" ? "complete" : "draft";
  const validation = validateCharacterDraft(draft, mode);
  if (!validation.ok) return { ok: false, error: validation.errors[0]?.message ?? "Invalid character." };

  await prisma.auxiliaryPanzerCharacter.update({
    where: { id: characterId },
    data: draftToPrismaData(draft, auth.id),
  });

  revalidatePanzer(characterId);
  return { ok: true };
}

export async function patchAuxiliaryPanzerCharacterAction(
  characterId: string,
  patch: Partial<AuxiliaryPanzerCharacterDraft>,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  const draft = rowToCharacterDraft(existing);
  const merged: AuxiliaryPanzerCharacterDraft = { ...draft, ...patch, id: characterId };

  await prisma.auxiliaryPanzerCharacter.update({
    where: { id: characterId },
    data: draftToPrismaData(merged, auth.id),
  });

  revalidatePanzer(characterId);
  return { ok: true };
}

export async function levelUpAuxiliaryPanzerCharacterAction(
  characterId: string,
  input: LevelUpInput,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  const draft = rowToCharacterDraft(existing);
  const merged = applyLevelUp(draft, input);

  await prisma.auxiliaryPanzerCharacter.update({
    where: { id: characterId },
    data: draftToPrismaData({ ...merged, id: characterId }, auth.id),
  });

  revalidatePanzer(characterId);
  return { ok: true };
}

export async function addAuxiliaryPanzerSessionNoteAction(
  characterId: string,
  note: { title?: string; body: string; tags?: string[] },
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  if (!note.body.trim()) return { ok: false, error: "Note body is required." };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  const draft = rowToCharacterDraft(existing);
  const entry: AuxiliaryPanzerSessionNote = {
    id: nextAuxiliaryPanzerId("note"),
    title: note.title?.trim() || undefined,
    body: note.body.trim(),
    tags: note.tags?.filter(Boolean),
    createdAt: new Date().toISOString(),
  };

  const merged: AuxiliaryPanzerCharacterDraft = {
    ...draft,
    id: characterId,
    sessionNotesJson: [entry, ...(draft.sessionNotesJson ?? [])],
  };

  await prisma.auxiliaryPanzerCharacter.update({
    where: { id: characterId },
    data: draftToPrismaData(merged, auth.id),
  });

  revalidatePanzer(characterId);
  return { ok: true };
}

export async function deleteAuxiliaryPanzerSessionNoteAction(
  characterId: string,
  noteId: string,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  const draft = rowToCharacterDraft(existing);
  const merged: AuxiliaryPanzerCharacterDraft = {
    ...draft,
    id: characterId,
    sessionNotesJson: (draft.sessionNotesJson ?? []).filter((n) => n.id !== noteId),
  };

  await prisma.auxiliaryPanzerCharacter.update({
    where: { id: characterId },
    data: draftToPrismaData(merged, auth.id),
  });

  revalidatePanzer(characterId);
  return { ok: true };
}

export async function deleteAuxiliaryPanzerCharacterAction(characterId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  await prisma.auxiliaryPanzerCharacter.update({
    where: { id: characterId },
    data: { deletedAt: new Date() },
  });

  revalidatePanzer();
  return { ok: true };
}

export async function archiveAuxiliaryPanzerCharacterAction(
  characterId: string,
  archived: boolean,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  await prisma.auxiliaryPanzerCharacter.update({
    where: { id: characterId },
    data: {
      isArchived: archived,
      buildStatus: archived ? "archived" : existing.buildStatus === "archived" ? "draft" : existing.buildStatus,
    },
  });

  revalidatePanzer();
  return { ok: true };
}

export async function cloneAuxiliaryPanzerCharacterAction(
  characterId: string,
): Promise<ActionResult<{ characterId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  const draft = rowToCharacterDraft(existing);
  draft.characterName = `${draft.characterName} (Copy)`;
  draft.buildStatus = "draft";
  delete draft.id;

  const row = await prisma.auxiliaryPanzerCharacter.create({
    data: draftToPrismaData(draft, auth.id),
  });

  revalidatePanzer();
  return { ok: true, data: { characterId: row.id } };
}

export async function randomizeAuxiliaryPanzerCharacterAction(
  config: AuxiliaryPanzerRandomBuildConfig,
): Promise<ActionResult<{ draft: AuxiliaryPanzerCharacterDraft; rollLog: unknown }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const result = randomizeCharacter(config);
  return { ok: true, data: { draft: result.characterDraft, rollLog: result.rollLog } };
}

export async function exportAuxiliaryPanzerCharacterAction(
  characterId: string,
  format: "json" | "markdown",
  options: AuxiliaryPanzerExportOptions = {},
): Promise<ActionResult<{ content: string; filename: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const row = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!row) return { ok: false, error: "Character not found." };

  const draft = rowToCharacterDraft(row);
  const slug = draft.characterName?.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "character";
  if (format === "json") {
    return {
      ok: true,
      data: { content: exportCharacterJson(draft, options), filename: `auxiliary-panzer-${slug}.json` },
    };
  }
  return {
    ok: true,
    data: { content: exportCharacterMarkdown(draft, options), filename: `auxiliary-panzer-${slug}.md` },
  };
}

export async function updateAuxiliaryPanzerAvatarAction(
  characterId: string,
  avatar: NonNullable<AuxiliaryPanzerCharacterDraft["avatar"]>,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await prisma.auxiliaryPanzerCharacter.findFirst({
    where: { id: characterId, userId: auth.id, deletedAt: null },
  });
  if (!existing) return { ok: false, error: "Character not found." };

  await prisma.auxiliaryPanzerCharacter.update({
    where: { id: characterId },
    data: { avatarJson: avatar },
  });

  revalidatePath(`/arcane-tools/auxiliary-panzer/characters/${characterId}`);
  return { ok: true };
}
