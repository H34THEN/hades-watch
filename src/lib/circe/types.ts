export type CirceColorTraits = {
  hue: number;
  saturation: number;
  value: number;
  colorFamily: string;
  colorTemperature: string;
  brightnessLabel: string;
  saturationLabel: string;
};

export type CirceCheckInDraft = {
  bodyArea?: string;
  bodySensation?: string;
  intensity?: number;
  emotionalTone?: string;
  secondaryEmotionTags?: string[];
  colorHex?: string;
  colorTraits?: CirceColorTraits;
  note?: string;
};

export type CirceReviewFilter = "today" | "yesterday" | "week" | "month" | "all";

export type CirceBodyMapFilter = "today" | "week" | "month" | "all";

export type CircePatternObservation = {
  id: string;
  label: string;
  detail?: string;
};

export type CirceBodyMapRow = {
  bodyArea: string;
  count: number;
  maxIntensity: number;
  avgIntensity: number;
  highIntensityCount: number;
  score: number;
};

export type CirceHomeSummary = {
  todayCount: number;
  companionLine: string;
  topBodyAreaToday: string | null;
  topBodyAreaWeek: string | null;
  lastReflection: string | null;
};

export const CIRCE_DRAFT_STORAGE_KEY = "circe-checkin-draft-v1";
