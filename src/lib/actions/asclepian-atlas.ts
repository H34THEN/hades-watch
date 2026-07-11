"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import {
  DEFAULT_ASCLEPIAN_ATLAS_SETTINGS,
  mergeAtlasSettings,
} from "@/lib/arcane-tools/asclepian-atlas/default-settings";
import {
  buildCirceEchoDraft,
  exportAsclepianAtlasEntryMarkdown,
} from "@/lib/arcane-tools/asclepian-atlas/export";
import {
  deleteAllAsclepianAtlasData,
  getAsclepianAtlasEntryForUser,
  getAsclepianPatternSummaryForUser,
  getOrCreateAsclepianAtlasSettings,
  listAsclepianAtlasEntries,
  type AsclepianHistoryFilters,
} from "@/lib/arcane-tools/asclepian-atlas/queries";
import {
  asclepianEntryInputSchema,
  asclepianSettingsInputSchema,
  sanitizeTag,
  type AsclepianEntryInput,
} from "@/lib/arcane-tools/asclepian-atlas/schema";
import { ATLAS_BODY_MAP_VERSION } from "@/lib/arcane-tools/asclepian-atlas/types";
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

const ATLAS_PATHS = [
  "/arcane-tools/asclepian-atlas",
  "/arcane-tools/asclepian-atlas/new",
  "/arcane-tools/asclepian-atlas/history",
  "/arcane-tools/asclepian-atlas/patterns",
  "/arcane-tools/asclepian-atlas/settings",
];

function revalidateAtlas(entryId?: string) {
  for (const p of ATLAS_PATHS) revalidatePath(p);
  if (entryId) revalidatePath(`/arcane-tools/asclepian-atlas/entry/${entryId}`);
}

export async function createAsclepianAtlasEntryAction(
  input: AsclepianEntryInput,
): Promise<ActionResult<{ entryId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const parsed = asclepianEntryInputSchema.safeParse({
    ...input,
    contextTags: input.contextTags?.map(sanitizeTag) ?? [],
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid entry." };
  }

  const data = parsed.data;
  const entry = await prisma.asclepianAtlasEntry.create({
    data: {
      userId: auth.id,
      title: data.title?.trim() || null,
      checkInType: data.checkInType,
      bodyMapVersion: ATLAS_BODY_MAP_VERSION,
      markersJson: data.markers,
      contextTagsJson: data.contextTags,
      globalRatingsJson: data.globalRatings,
      overallNotes: data.overallNotes?.trim() || null,
      markedForReview: data.markedForReview ?? false,
    },
  });

  revalidateAtlas(entry.id);
  return { ok: true, data: { entryId: entry.id } };
}

export async function updateAsclepianAtlasEntryAction(
  entryId: string,
  input: AsclepianEntryInput,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getAsclepianAtlasEntryForUser(auth.id, entryId);
  if (!existing) return { ok: false, error: "Entry not found." };

  const parsed = asclepianEntryInputSchema.safeParse({
    ...input,
    contextTags: input.contextTags?.map(sanitizeTag) ?? [],
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid entry." };
  }

  const data = parsed.data;
  await prisma.asclepianAtlasEntry.update({
    where: { id: entryId },
    data: {
      title: data.title?.trim() || null,
      checkInType: data.checkInType,
      markersJson: data.markers,
      contextTagsJson: data.contextTags,
      globalRatingsJson: data.globalRatings,
      overallNotes: data.overallNotes?.trim() || null,
      markedForReview: data.markedForReview ?? false,
    },
  });

  revalidateAtlas(entryId);
  return { ok: true };
}

export async function deleteAsclepianAtlasEntryAction(entryId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getAsclepianAtlasEntryForUser(auth.id, entryId);
  if (!existing) return { ok: false, error: "Entry not found." };

  await prisma.asclepianAtlasEntry.update({
    where: { id: entryId },
    data: { deletedAt: new Date() },
  });

  revalidateAtlas(entryId);
  return { ok: true };
}

export async function toggleAsclepianReviewFlagAction(
  entryId: string,
  marked: boolean,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getAsclepianAtlasEntryForUser(auth.id, entryId);
  if (!existing) return { ok: false, error: "Entry not found." };

  await prisma.asclepianAtlasEntry.update({
    where: { id: entryId },
    data: { markedForReview: marked },
  });

  revalidateAtlas(entryId);
  return { ok: true };
}

export async function getAsclepianAtlasEntriesAction(
  filters: AsclepianHistoryFilters = {},
): Promise<ActionResult<Awaited<ReturnType<typeof listAsclepianAtlasEntries>>>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };
  const entries = await listAsclepianAtlasEntries(auth.id, filters);
  return { ok: true, data: entries };
}

export async function getAsclepianAtlasPatternSummaryAction(): Promise<
  ActionResult<Awaited<ReturnType<typeof getAsclepianPatternSummaryForUser>>>
> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };
  return { ok: true, data: await getAsclepianPatternSummaryForUser(auth.id) };
}

export async function getAsclepianAtlasSettingsAction(): Promise<
  ActionResult<Awaited<ReturnType<typeof getOrCreateAsclepianAtlasSettings>>>
> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };
  return { ok: true, data: await getOrCreateAsclepianAtlasSettings(auth.id) };
}

export async function updateAsclepianAtlasSettingsAction(
  input: Partial<typeof DEFAULT_ASCLEPIAN_ATLAS_SETTINGS>,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const parsed = asclepianSettingsInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid settings." };

  const current = await getOrCreateAsclepianAtlasSettings(auth.id);
  const next = mergeAtlasSettings({ ...current, ...parsed.data, version: 1 });

  await prisma.asclepianAtlasSettings.upsert({
    where: { userId: auth.id },
    create: { userId: auth.id, settingsJson: next },
    update: { settingsJson: next },
  });

  revalidateAtlas();
  return { ok: true };
}

export async function exportAsclepianAtlasEntryMarkdownAction(
  entryId: string,
): Promise<ActionResult<{ markdown: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const entry = await getAsclepianAtlasEntryForUser(auth.id, entryId);
  if (!entry) return { ok: false, error: "Entry not found." };

  const markdown = exportAsclepianAtlasEntryMarkdown(entry);
  await prisma.asclepianAtlasExport.create({
    data: { userId: auth.id, entryId, exportType: "markdown" },
  });

  return { ok: true, data: { markdown } };
}

export async function createCirceEchoDraftFromAsclepianEntryAction(
  entryId: string,
): Promise<ActionResult<{ draftKey: string; redirectPath: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const settings = await getOrCreateAsclepianAtlasSettings(auth.id);
  if (!settings.circeEchoEnabled) {
    return { ok: false, error: "Enable CIRCE Echo in Atlas settings first." };
  }

  const entry = await getAsclepianAtlasEntryForUser(auth.id, entryId);
  if (!entry) return { ok: false, error: "Entry not found." };

  buildCirceEchoDraft(entry);
  const draftKey = `asclepian-atlas-circe-echo-${entryId}`;

  return {
    ok: true,
    data: {
      draftKey,
      redirectPath: `/arcane-tools/circe/journal/new?atlasEcho=${encodeURIComponent(entryId)}`,
    },
  };
}

export async function deleteAllAsclepianAtlasDataAction(): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };
  await deleteAllAsclepianAtlasData(auth.id);
  revalidateAtlas();
  return { ok: true };
}

export async function duplicateAsclepianEntryAsDraftAction(
  entryId: string,
): Promise<ActionResult<{ markers: AsclepianEntryInput["markers"]; checkInType: string; contextTags: string[] }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const entry = await getAsclepianAtlasEntryForUser(auth.id, entryId);
  if (!entry) return { ok: false, error: "Entry not found." };

  const markers = Array.isArray(entry.markersJson)
    ? (entry.markersJson as AsclepianEntryInput["markers"]).map((m) => ({
        ...m,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }))
    : [];

  return {
    ok: true,
    data: {
      markers,
      checkInType: entry.checkInType,
      contextTags: Array.isArray(entry.contextTagsJson) ? (entry.contextTagsJson as string[]) : [],
    },
  };
}
