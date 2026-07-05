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
import { prisma } from "@/lib/prisma";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

function revalidateCirce() {
  revalidatePath("/arcane-tools/circe");
  revalidatePath("/arcane-tools/circe/review");
  revalidatePath("/arcane-tools/circe/patterns");
  revalidatePath("/arcane-tools/circe/body-map");
  revalidatePath("/arcane-tools/circe/strands");
  revalidatePath("/arcane-tools/circe/analytics");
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

export type RegulationSessionInput = {
  regulationType: string;
  durationSec: number;
  completed: boolean;
  steps?: number;
  rounds?: number;
  paceMs?: number;
};

export async function createRegulationSession(
  input: RegulationSessionInput,
): Promise<ActionResult<{ entryId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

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
      reflection: input.completed ? "I saved this session with you." : "Session paused — saved when you chose.",
      privateLocked: true,
      trainingOk: false,
    },
  });

  revalidateCirce();
  return { ok: true, data: { entryId: entry.id } };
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

export async function updateCirceSettings(input: {
  soundCuesEnabled?: boolean;
  reducedMotion?: boolean;
  lowStimulationMode?: boolean;
}): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  await prisma.circeUserSettings.upsert({
    where: { userId: auth.id },
    create: { userId: auth.id, ...input },
    update: input,
  });

  revalidatePath("/arcane-tools/circe/settings");
  revalidatePath("/arcane-tools/circe", "layout");
  return { ok: true };
}

export async function exportCirceEntries(): Promise<ActionResult<{ json: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const entries = await prisma.circeEntry.findMany({
    where: { userId: auth.id, deletedAt: null },
    orderBy: { createdAt: "asc" },
  });

  const payload = {
    exportedAt: new Date().toISOString(),
    userId: auth.id,
    entries,
  };

  return { ok: true, data: { json: JSON.stringify(payload, null, 2) } };
}

export async function getCirceSettingsAction() {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { error: auth.error };
  return getOrCreateCirceSettings(auth.id);
}
