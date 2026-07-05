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
  secondaryBodyAreas?: string[];
  secondaryBodySensations?: string[];
  intensity?: number;
  emotionalTone?: string;
  emotionL1?: string;
  emotionL2?: string;
  emotionL3?: string;
  secondaryEmotionTags?: string[];
  colorHex?: string;
  colorTraits?: CirceColorTraits;
  note?: string;
};

export type CirceReviewFilter = "today" | "yesterday" | "week" | "month" | "all";

export type CirceBodyMapFilter = "today" | "week" | "month" | "all";

export type CircePatternCategory = "all" | "body" | "tone" | "color" | "intensity" | "regulation";

export type CirceReviewQuery = {
  filter?: CirceReviewFilter;
  localDate?: string;
  bodyArea?: string;
  bodySensation?: string;
  emotionalTone?: string;
  emotionL1?: string;
  colorFamily?: string;
  colorTemperature?: string;
  intensityMin?: number;
  intensityMax?: number;
  entryMode?: "BODY_CHECKIN" | "REGULATION" | "QUICK_NOTE";
  search?: string;
};

export type CircePatternObservation = {
  id: string;
  category: CircePatternCategory;
  label: string;
  detail?: string;
  reviewHref?: string;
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
  greeting: string;
  companionLines: string[];
  topBodyAreaToday: string | null;
  topBodyAreaWeek: string | null;
  lastReflection: string | null;
  regulationToday: number;
  strandPreview: import("@/lib/circe/color-strands").CirceColorStrandEntry[];
};

export const CIRCE_DRAFT_STORAGE_KEY = "circe-checkin-draft-v3";

export const MAX_SECONDARY_EMOTION_TAGS = 5;

export type { CirceDisplayMode } from "@/lib/circe/display-settings";
