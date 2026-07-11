import { z } from "zod";

const orientationSchema = z.enum(["front", "back", "left", "right", "zoom"]);
const checkInTypeSchema = z.enum([
  "quick_body_mark",
  "full_body_check_in",
  "workout_recovery",
  "medication_change",
  "nicotine_smoking_cessation",
  "cannabis_effect",
  "disability_flare",
  "emotional_body_signal",
  "general",
]);

const markerTypeSchema = z.enum([
  "pain", "ache", "sharp_pain", "dull_pain", "burning", "tingling", "numbness", "pressure",
  "tightness", "stiffness", "soreness", "weakness", "fatigue", "heaviness", "swelling_sensation",
  "heat", "cold", "itching", "pulsing_throbbing", "cramping", "nausea", "dizziness_lightheadedness",
  "shortness_of_breath_note", "sensory_overload", "tension", "emotional_body_sensation",
  "mobility_limitation", "injury_note", "skin_change_note", "medication_effect_note",
  "nicotine_smoking_cessation_note", "cannabis_effect_note", "workout_recovery_note",
  "sleep_related_note", "hydration_food_related_note", "menstruation_hormonal_note", "other",
]);

export const asclepianMarkerSchema = z.object({
  id: z.string().min(1).max(64),
  orientation: orientationSchema,
  bodyRegion: z.string().min(1).max(80),
  bodySubregion: z.string().max(80).optional(),
  zoomRegion: z.string().max(80).optional(),
  side: z.enum(["left", "right", "center", "both", "unsure"]).optional(),
  xPercent: z.number().min(0).max(100).optional(),
  yPercent: z.number().min(0).max(100).optional(),
  markerType: markerTypeSchema,
  intensity: z.number().int().min(0).max(10),
  duration: z.enum(["just_started", "minutes", "hours", "days", "weeks", "recurring"]).optional(),
  frequency: z.enum(["first_time", "occasional", "daily", "multiple_times_a_day", "constant", "comes_and_goes"]).optional(),
  changeSinceLast: z.enum(["much_better", "slightly_better", "same", "slightly_worse", "much_worse", "unsure"]).optional(),
  mobilityImpact: z.number().int().min(0).max(5).optional(),
  sensoryImpact: z.number().int().min(0).max(5).optional(),
  emotionalImpact: z.number().int().min(0).max(5).optional(),
  confidence: z.enum(["low", "medium", "high"]).optional(),
  notes: z.string().max(2000).optional(),
  tags: z.array(z.string().max(64)).max(20).optional(),
  watchArea: z.boolean().optional(),
  newOrFamiliar: z.enum(["new", "familiar", "changing", "unsure"]).optional(),
  interferesWith: z.string().max(500).optional(),
  createdAt: z.string(),
});

export const asclepianGlobalRatingsSchema = z.object({
  overallPain: z.number().int().min(0).max(10).optional(),
  overallEnergy: z.number().int().min(0).max(10).optional(),
  overallMobility: z.number().int().min(0).max(10).optional(),
  overallStress: z.number().int().min(0).max(10).optional(),
  overallSensoryLoad: z.number().int().min(0).max(10).optional(),
  overallSleepQuality: z.number().int().min(0).max(10).optional(),
});

export const asclepianEntryInputSchema = z.object({
  title: z.string().max(160).optional(),
  checkInType: checkInTypeSchema,
  markers: z.array(asclepianMarkerSchema).min(1).max(50),
  contextTags: z.array(z.string().max(64)).max(30).default([]),
  globalRatings: asclepianGlobalRatingsSchema.default({}),
  overallNotes: z.string().max(5000).optional(),
  markedForReview: z.boolean().optional(),
});

export const asclepianSettingsInputSchema = z.object({
  lowStimulation: z.boolean().optional(),
  highContrast: z.boolean().optional(),
  markerShapeMode: z.enum(["color_and_shape", "shape_first", "plain"]).optional(),
  bodyOutlineStyle: z.enum(["standard", "high_contrast", "low_detail"]).optional(),
  sensitiveTagsEnabled: z.boolean().optional(),
  circeEchoEnabled: z.boolean().optional(),
  exportExpandedMarkers: z.boolean().optional(),
});

export type AsclepianEntryInput = z.infer<typeof asclepianEntryInputSchema>;

export function sanitizeTag(tag: string): string {
  return tag.trim().slice(0, 64).replace(/[<>]/g, "");
}
