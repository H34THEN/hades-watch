import type { CirceEntry, CirceUserSettings } from "@/generated/prisma/client";

export const CIRCE_EXPORT_SCHEMA = "hades-watch-circe-export";
export const CIRCE_EXPORT_VERSION = 2;

export type CirceExportOptions = {
  includeDeleted?: boolean;
  includeNotes?: boolean;
  includeSettings?: boolean;
};

export type CirceExportPayload = {
  schema: typeof CIRCE_EXPORT_SCHEMA;
  version: typeof CIRCE_EXPORT_VERSION;
  exportedAt: string;
  source: "WEB";
  privacy: "private-user-export";
  userId: string;
  settings?: CirceUserSettings | null;
  entries: CirceExportEntry[];
};

export type CirceExportEntry = {
  id: string;
  createdAt: string;
  updatedAt: string;
  localDate: string | null;
  entryMode: string;
  source: string;
  sourceDeviceId: string | null;
  externalEntryId: string | null;
  bodyArea: string | null;
  bodySensation: string | null;
  secondaryBodyAreas: unknown;
  secondaryBodySensations: unknown;
  intensity: number | null;
  emotionalTone: string | null;
  emotionL1: string | null;
  emotionL2: string | null;
  emotionL3: string | null;
  secondaryEmotionTags: unknown;
  colorHex: string | null;
  colorHue: number | null;
  colorSaturation: number | null;
  colorValue: number | null;
  colorFamily: string | null;
  colorTemperature: string | null;
  colorBrightnessLabel: string | null;
  colorSaturationLabel: string | null;
  note: string | null;
  reflection: string | null;
  regulationType: string | null;
  regulationDurationSec: number | null;
  regulationCompleted: boolean | null;
  regulationSteps: number | null;
  regulationRounds: number | null;
  regulationPaceMs: number | null;
  sourceEntryId: string | null;
  helpfulnessRating: string | null;
  helpfulnessNote: string | null;
  beforeIntensity: number | null;
  afterIntensity: number | null;
  supportTags: unknown;
  privateLocked: boolean;
  deletedAt: string | null;
};

function serializeEntry(entry: CirceEntry, includeNotes: boolean): CirceExportEntry {
  return {
    id: entry.id,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
    localDate: entry.localDate,
    entryMode: entry.entryMode,
    source: entry.source,
    sourceDeviceId: entry.sourceDeviceId,
    externalEntryId: entry.externalEntryId,
    bodyArea: entry.bodyArea,
    bodySensation: entry.bodySensation,
    secondaryBodyAreas: entry.secondaryBodyAreas,
    secondaryBodySensations: entry.secondaryBodySensations,
    intensity: entry.intensity,
    emotionalTone: entry.emotionalTone,
    emotionL1: entry.emotionL1,
    emotionL2: entry.emotionL2,
    emotionL3: entry.emotionL3,
    secondaryEmotionTags: entry.secondaryEmotionTags,
    colorHex: entry.colorHex,
    colorHue: entry.colorHue,
    colorSaturation: entry.colorSaturation,
    colorValue: entry.colorValue,
    colorFamily: entry.colorFamily,
    colorTemperature: entry.colorTemperature,
    colorBrightnessLabel: entry.colorBrightnessLabel,
    colorSaturationLabel: entry.colorSaturationLabel,
    note: includeNotes ? entry.note : entry.note ? "[redacted]" : null,
    reflection: entry.reflection,
    regulationType: entry.regulationType,
    regulationDurationSec: entry.regulationDurationSec,
    regulationCompleted: entry.regulationCompleted,
    regulationSteps: entry.regulationSteps,
    regulationRounds: entry.regulationRounds,
    regulationPaceMs: entry.regulationPaceMs,
    sourceEntryId: entry.sourceEntryId,
    helpfulnessRating: entry.helpfulnessRating,
    helpfulnessNote: includeNotes ? entry.helpfulnessNote : entry.helpfulnessNote ? "[redacted]" : null,
    beforeIntensity: entry.beforeIntensity,
    afterIntensity: entry.afterIntensity,
    supportTags: entry.supportTags,
    privateLocked: entry.privateLocked,
    deletedAt: entry.deletedAt?.toISOString() ?? null,
  };
}

export function buildCirceExportPayload(
  userId: string,
  entries: CirceEntry[],
  settings: CirceUserSettings | null,
  options: CirceExportOptions = {},
): CirceExportPayload {
  const includeNotes = options.includeNotes !== false;
  const includeSettings = options.includeSettings !== false;

  return {
    schema: CIRCE_EXPORT_SCHEMA,
    version: CIRCE_EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    source: "WEB",
    privacy: "private-user-export",
    userId,
    settings: includeSettings ? settings : undefined,
    entries: entries.map((e) => serializeEntry(e, includeNotes)),
  };
}
