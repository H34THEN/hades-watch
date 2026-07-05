"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import { deriveColorTraits } from "@/lib/circe/color-traits";
import { generateReflection } from "@/lib/circe/reflection";
import {
  getCirceEntryForUser,
  getOrCreateCirceSettings,
  getRecentCirceEntries,
  localDateKey,
} from "@/lib/circe/queries";
import type { CirceCheckInDraft } from "@/lib/circe/types";
import { buildEmotionalToneFromTaxonomy } from "@/lib/circe/taxonomy";
import { buildCirceExportPayload, type CirceExportOptions } from "@/lib/circe/export";
import type { CirceHelpfulnessRating, RegulationSessionInput } from "@/lib/circe/regulation-sessions";
import { prisma } from "@/lib/prisma";

export type { RegulationSessionInput };

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function revalidateCirce() {
  const paths = [
    "/arcane-tools/circe",
    "/arcane-tools/circe/review",
    "/arcane-tools/circe/patterns",
    "/arcane-tools/circe/body-map",
    "/arcane-tools/circe/strands",
    "/arcane-tools/circe/analytics",
    "/arcane-tools/circe/journal",
    "/arcane-tools/circe/calendar",
    "/arcane-tools/circe/cards",
    "/arcane-tools/circe/codex",
    "/arcane-tools/circe/blanket",
    "/arcane-tools/circe/settings/export",
    "/arcane-tools/circe/device",
  ];
  for (const p of paths) revalidatePath(p);
}

export async function createCirceCheckInEntry(
  draft: CirceCheckInDraft,
): Promise<ActionResult<{ entryId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const traits = draft.colorHex ? deriveColorTraits(draft.colorHex) : null;
  const recent = await getRecentCirceEntries(auth.id, 10);
  const emotionalTone =
    draft.emotionalTone ??
    buildEmotionalToneFromTaxonomy({
      emotionL1: draft.emotionL1,
      emotionL2: draft.emotionL2,
      emotionL3: draft.emotionL3,
    }) ??
    null;

  const entry = await prisma.circeEntry.create({
    data: {
      userId: auth.id,
      localDate: localDateKey(new Date()),
      entryMode: "BODY_CHECKIN",
      bodyArea: draft.bodyArea ?? null,
      bodySensation: draft.bodySensation ?? null,
      secondaryBodyAreas: draft.secondaryBodyAreas?.length ? draft.secondaryBodyAreas : undefined,
      secondaryBodySensations: draft.secondaryBodySensations?.length
        ? draft.secondaryBodySensations
        : undefined,
      intensity: draft.intensity ?? null,
      emotionalTone,
      emotionL1: draft.emotionL1 ?? null,
      emotionL2: draft.emotionL2 ?? null,
      emotionL3: draft.emotionL3 ?? null,
      secondaryEmotionTags: draft.secondaryEmotionTags?.length ? draft.secondaryEmotionTags : undefined,
      colorHex: draft.colorHex ?? null,
      colorHue: traits?.hue ?? null,
      colorSaturation: traits?.saturation ?? null,
      colorValue: traits?.value ?? null,
      colorFamily: traits?.colorFamily ?? null,
      colorTemperature: traits?.colorTemperature ?? null,
      colorBrightnessLabel: traits?.brightnessLabel ?? null,
      colorSaturationLabel: traits?.saturationLabel ?? null,
      note: draft.note?.trim() || null,
      privateLocked: true,
      trainingOk: false,
    },
  });

  const reflection = generateReflection({ entry, recentEntries: recent });
  await prisma.circeEntry.update({
    where: { id: entry.id },
    data: { reflection },
  });

  revalidateCirce();
  return { ok: true, data: { entryId: entry.id } };
}

export type QuickNoteInput = {
  note: string;
  colorHex?: string;
  emotionL1?: string;
  emotionL2?: string;
  emotionL3?: string;
};

export async function createCirceQuickNote(input: QuickNoteInput): Promise<ActionResult<{ entryId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const note = input.note.trim();
  if (!note) return { ok: false, error: "A quiet note needs a few words." };

  const traits = input.colorHex ? deriveColorTraits(input.colorHex) : null;
  const emotionalTone =
    buildEmotionalToneFromTaxonomy({
      emotionL1: input.emotionL1,
      emotionL2: input.emotionL2,
      emotionL3: input.emotionL3,
    }) ?? null;

  const entry = await prisma.circeEntry.create({
    data: {
      userId: auth.id,
      localDate: localDateKey(new Date()),
      entryMode: "QUICK_NOTE",
      note,
      emotionalTone,
      emotionL1: input.emotionL1 ?? null,
      emotionL2: input.emotionL2 ?? null,
      emotionL3: input.emotionL3 ?? null,
      colorHex: input.colorHex ?? null,
      colorHue: traits?.hue ?? null,
      colorSaturation: traits?.saturation ?? null,
      colorValue: traits?.value ?? null,
      colorFamily: traits?.colorFamily ?? null,
      colorTemperature: traits?.colorTemperature ?? null,
      colorBrightnessLabel: traits?.brightnessLabel ?? null,
      colorSaturationLabel: traits?.saturationLabel ?? null,
      reflection: "A quiet note is allowed. I saved this with you.",
      privateLocked: true,
      trainingOk: false,
    },
  });

  revalidateCirce();
  return { ok: true, data: { entryId: entry.id } };
}

export async function createRegulationSession(
  input: RegulationSessionInput,
): Promise<ActionResult<{ entryId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  let beforeIntensity = input.beforeIntensity ?? null;
  if (input.sourceEntryId) {
    const source = await getCirceEntryForUser(auth.id, input.sourceEntryId);
    if (source?.intensity != null) {
      beforeIntensity = source.intensity;
    }
  }

  const entry = await prisma.circeEntry.create({
    data: {
      userId: auth.id,
      localDate: localDateKey(new Date()),
      entryMode: "REGULATION",
      regulationType: input.regulationType,
      regulationDurationSec: input.durationSec,
      regulationCompleted: input.completed,
      regulationSteps: input.steps ?? null,
      regulationRounds: input.rounds ?? null,
      regulationPaceMs: input.paceMs ?? null,
      sourceEntryId: input.sourceEntryId ?? null,
      beforeIntensity,
      reflection: input.completed
        ? "Private session saved. No need to decide what it means yet."
        : "Session paused — saved when you chose.",
      privateLocked: true,
      trainingOk: false,
    },
  });

  revalidateCirce();
  revalidatePath(`/arcane-tools/circe/regulate/saved/${entry.id}`);
  return { ok: true, data: { entryId: entry.id } };
}

export async function updateRegulationHelpfulness(
  entryId: string,
  rating: CirceHelpfulnessRating,
  note?: string,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getCirceEntryForUser(auth.id, entryId);
  if (!existing || existing.entryMode !== "REGULATION") {
    return { ok: false, error: "Regulation session not found." };
  }

  await prisma.circeEntry.update({
    where: { id: entryId },
    data: {
      helpfulnessRating: rating,
      helpfulnessNote: note?.trim() || null,
    },
  });

  revalidateCirce();
  revalidatePath(`/arcane-tools/circe/regulate/saved/${entryId}`);
  return { ok: true };
}

export async function deleteCirceEntry(entryId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const existing = await getCirceEntryForUser(auth.id, entryId);
  if (!existing) return { ok: false, error: "Entry not found." };

  await prisma.circeEntry.update({
    where: { id: entryId },
    data: { deletedAt: new Date() },
  });

  revalidateCirce();
  return { ok: true };
}

export async function deleteAllCirceData(): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  await prisma.circeEntry.updateMany({
    where: { userId: auth.id, deletedAt: null },
    data: { deletedAt: new Date() },
  });

  revalidateCirce();
  return { ok: true };
}

export type CirceSettingsUpdate = {
  soundCuesEnabled?: boolean;
  reducedMotion?: boolean;
  lowStimulationMode?: boolean;
  defaultReviewMode?: string;
  defaultChronicleMode?: string;
  hudOutlineStyle?: string;
  hudDensity?: string;
  hudGlow?: string;
  strandStyle?: string;
  colorBeadShape?: string;
  entryCardStyle?: string;
  circeSpecterEnabled?: boolean;
  circeSpecterStyle?: string;
  circeSpecterAnimation?: string;
  circeSpecterFrequency?: string;
  circeSpecterHome?: boolean;
  circeSpecterReflection?: boolean;
  circeSpecterRegulation?: boolean;
  circeSpecterDisplay?: string;
};

export async function updateCirceSettings(input: CirceSettingsUpdate): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  await prisma.circeUserSettings.upsert({
    where: { userId: auth.id },
    create: { userId: auth.id, ...input },
    update: input,
  });

  revalidatePath("/arcane-tools/circe/settings");
  revalidatePath("/arcane-tools/circe/settings/display");
  revalidatePath("/arcane-tools/circe/settings/specter");
  revalidatePath("/arcane-tools/circe", "layout");
  return { ok: true };
}

export async function exportCirceEntries(
  options: CirceExportOptions = {},
): Promise<ActionResult<{ json: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const includeDeleted = options.includeDeleted === true;
  const entries = await prisma.circeEntry.findMany({
    where: {
      userId: auth.id,
      ...(includeDeleted ? {} : { deletedAt: null }),
    },
    orderBy: { createdAt: "asc" },
  });

  const settings =
    options.includeSettings !== false ? await getOrCreateCirceSettings(auth.id) : null;

  const payload = buildCirceExportPayload(auth.id, entries, settings, options);

  return { ok: true, data: { json: JSON.stringify(payload, null, 2) } };
}

export async function getCirceSettingsAction() {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { error: auth.error };
  return getOrCreateCirceSettings(auth.id);
}
