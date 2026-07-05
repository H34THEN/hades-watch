"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { draftToPrismaData, rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";
import { validateCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/validation";
import { exportCharacterJson, exportCharacterMarkdown } from "@/lib/arcane-tools/auxiliary-panzer/exports";
import { randomizeCharacter } from "@/lib/arcane-tools/auxiliary-panzer/randomizer";
import type { AuxiliaryPanzerRandomBuildConfig } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function revalidatePanzer() {
  for (const p of [
    "/arcane-tools/auxiliary-panzer",
    "/arcane-tools/auxiliary-panzer/characters",
    "/arcane-tools/auxiliary-panzer/builder",
  ]) {
    revalidatePath(p);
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

  revalidatePanzer();
  revalidatePath(`/arcane-tools/auxiliary-panzer/characters/${characterId}`);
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
      data: { content: exportCharacterJson(draft), filename: `auxiliary-panzer-${slug}.json` },
    };
  }
  return {
    ok: true,
    data: { content: exportCharacterMarkdown(draft), filename: `auxiliary-panzer-${slug}.md` },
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
