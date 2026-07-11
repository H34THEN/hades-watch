export type AsclepianBodyOrientation = "front" | "back" | "left" | "right" | "zoom";

export type AsclepianCheckInType =
  | "quick_body_mark"
  | "full_body_check_in"
  | "workout_recovery"
  | "medication_change"
  | "nicotine_smoking_cessation"
  | "cannabis_effect"
  | "disability_flare"
  | "emotional_body_signal"
  | "general";

export type AsclepianMarkerType =
  | "pain"
  | "ache"
  | "sharp_pain"
  | "dull_pain"
  | "burning"
  | "tingling"
  | "numbness"
  | "pressure"
  | "tightness"
  | "stiffness"
  | "soreness"
  | "weakness"
  | "fatigue"
  | "heaviness"
  | "swelling_sensation"
  | "heat"
  | "cold"
  | "itching"
  | "pulsing_throbbing"
  | "cramping"
  | "nausea"
  | "dizziness_lightheadedness"
  | "shortness_of_breath_note"
  | "sensory_overload"
  | "tension"
  | "emotional_body_sensation"
  | "mobility_limitation"
  | "injury_note"
  | "skin_change_note"
  | "medication_effect_note"
  | "nicotine_smoking_cessation_note"
  | "cannabis_effect_note"
  | "workout_recovery_note"
  | "sleep_related_note"
  | "hydration_food_related_note"
  | "menstruation_hormonal_note"
  | "other";

export type AsclepianChangeSinceLast =
  | "much_better"
  | "slightly_better"
  | "same"
  | "slightly_worse"
  | "much_worse"
  | "unsure";

export type AsclepianDuration =
  | "just_started"
  | "minutes"
  | "hours"
  | "days"
  | "weeks"
  | "recurring";

export type AsclepianFrequency =
  | "first_time"
  | "occasional"
  | "daily"
  | "multiple_times_a_day"
  | "constant"
  | "comes_and_goes";

export type AsclepianConfidence = "low" | "medium" | "high";

export type AsclepianBodySide = "left" | "right" | "center" | "both" | "unsure";

export type AsclepianMarker = {
  id: string;
  orientation: AsclepianBodyOrientation;
  bodyRegion: string;
  bodySubregion?: string;
  zoomRegion?: string;
  side?: AsclepianBodySide;
  xPercent?: number;
  yPercent?: number;
  markerType: AsclepianMarkerType;
  intensity: number;
  duration?: AsclepianDuration;
  frequency?: AsclepianFrequency;
  changeSinceLast?: AsclepianChangeSinceLast;
  mobilityImpact?: number;
  sensoryImpact?: number;
  emotionalImpact?: number;
  confidence?: AsclepianConfidence;
  notes?: string;
  tags?: string[];
  watchArea?: boolean;
  newOrFamiliar?: "new" | "familiar" | "changing" | "unsure";
  interferesWith?: string;
  createdAt: string;
};

export type AsclepianGlobalRatings = {
  overallPain?: number;
  overallEnergy?: number;
  overallMobility?: number;
  overallStress?: number;
  overallSensoryLoad?: number;
  overallSleepQuality?: number;
};

export type AsclepianAtlasEntryDraft = {
  title?: string;
  checkInType: AsclepianCheckInType;
  selectedOrientation: AsclepianBodyOrientation;
  selectedZoomRegion?: string;
  markers: AsclepianMarker[];
  contextTags: string[];
  globalRatings: AsclepianGlobalRatings;
  overallNotes?: string;
  markedForReview?: boolean;
};

export type AsclepianAtlasSettings = {
  version: number;
  lowStimulation: boolean;
  highContrast: boolean;
  markerShapeMode: "color_and_shape" | "shape_first" | "plain";
  bodyOutlineStyle: "standard" | "high_contrast" | "low_detail";
  sensitiveTagsEnabled: boolean;
  circeEchoEnabled: boolean;
  exportExpandedMarkers: boolean;
};

export type AsclepianEntrySummary = {
  id: string;
  title: string | null;
  checkInType: string;
  markerCount: number;
  topMarkerTypes: string[];
  highestIntensity: number;
  averageIntensity: number;
  contextTags: string[];
  notePreview: string | null;
  markedForReview: boolean;
  createdAt: Date;
};

export type AsclepianPatternSummary = {
  totalEntries: number;
  totalMarkers: number;
  mostFrequentRegions: { region: string; count: number }[];
  mostFrequentMarkerTypes: { type: string; label: string; count: number; avgIntensity: number }[];
  contextTagCounts: { tag: string; count: number }[];
  markedForReviewCount: number;
  highestIntensityEntries: { id: string; title: string | null; intensity: number; createdAt: Date }[];
  hasEnoughData: boolean;
};

export const ATLAS_DRAFT_STORAGE_KEY = "asclepian-atlas-draft-v1";
export const ATLAS_BODY_MAP_VERSION = "atlas-v1";
export const ATLAS_MOTTO = "The body keeps signals. The Atlas helps you mark them.";
