import type { AsclepianMarkerType } from "@/lib/arcane-tools/asclepian-atlas/types";

export type MarkerTypeDef = {
  id: AsclepianMarkerType;
  label: string;
  plainLanguageDescription: string;
  suggestedColorToken: string;
  suggestedShape: "circle" | "diamond" | "square" | "triangle" | "hex";
  sensitiveCategory: boolean;
  defaultEnabled: boolean;
};

export const ASCLEPIAN_MARKER_TYPES: MarkerTypeDef[] = [
  { id: "pain", label: "Pain", plainLanguageDescription: "General pain signal", suggestedColorToken: "atlas-pomegranate", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "ache", label: "Ache", plainLanguageDescription: "Dull ongoing ache", suggestedColorToken: "atlas-bronze", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "sharp_pain", label: "Sharp pain", plainLanguageDescription: "Sudden or stabbing sensation", suggestedColorToken: "atlas-pomegranate", suggestedShape: "diamond", sensitiveCategory: false, defaultEnabled: true },
  { id: "dull_pain", label: "Dull pain", plainLanguageDescription: "Low-grade persistent discomfort", suggestedColorToken: "atlas-bronze", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "burning", label: "Burning", plainLanguageDescription: "Heat or burn-like sensation", suggestedColorToken: "atlas-pomegranate", suggestedShape: "triangle", sensitiveCategory: false, defaultEnabled: true },
  { id: "tingling", label: "Tingling", plainLanguageDescription: "Pins, needles, or buzzing", suggestedColorToken: "atlas-violet", suggestedShape: "hex", sensitiveCategory: false, defaultEnabled: true },
  { id: "numbness", label: "Numbness", plainLanguageDescription: "Reduced or absent sensation", suggestedColorToken: "atlas-violet", suggestedShape: "square", sensitiveCategory: false, defaultEnabled: true },
  { id: "pressure", label: "Pressure", plainLanguageDescription: "Weight or pressing feeling", suggestedColorToken: "atlas-bronze", suggestedShape: "square", sensitiveCategory: false, defaultEnabled: true },
  { id: "tightness", label: "Tightness", plainLanguageDescription: "Constricted or bound feeling", suggestedColorToken: "atlas-bronze", suggestedShape: "square", sensitiveCategory: false, defaultEnabled: true },
  { id: "stiffness", label: "Stiffness", plainLanguageDescription: "Limited ease of movement", suggestedColorToken: "atlas-bone", suggestedShape: "square", sensitiveCategory: false, defaultEnabled: true },
  { id: "soreness", label: "Soreness", plainLanguageDescription: "Tender or overworked tissue", suggestedColorToken: "atlas-green", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "weakness", label: "Weakness", plainLanguageDescription: "Reduced strength or support", suggestedColorToken: "atlas-violet", suggestedShape: "triangle", sensitiveCategory: false, defaultEnabled: true },
  { id: "fatigue", label: "Fatigue", plainLanguageDescription: "Heavy tiredness in the body", suggestedColorToken: "atlas-bone", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "heaviness", label: "Heaviness", plainLanguageDescription: "Body feels weighted or slow", suggestedColorToken: "atlas-bone", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "swelling_sensation", label: "Swelling sensation", plainLanguageDescription: "Feels swollen or puffy", suggestedColorToken: "atlas-green", suggestedShape: "hex", sensitiveCategory: false, defaultEnabled: true },
  { id: "heat", label: "Heat", plainLanguageDescription: "Warm or hot area", suggestedColorToken: "atlas-pomegranate", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "cold", label: "Cold", plainLanguageDescription: "Cool or cold area", suggestedColorToken: "atlas-violet", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "itching", label: "Itching", plainLanguageDescription: "Itch or skin irritation", suggestedColorToken: "atlas-green", suggestedShape: "diamond", sensitiveCategory: false, defaultEnabled: true },
  { id: "pulsing_throbbing", label: "Pulsing / throbbing", plainLanguageDescription: "Rhythmic or beating sensation", suggestedColorToken: "atlas-pomegranate", suggestedShape: "diamond", sensitiveCategory: false, defaultEnabled: true },
  { id: "cramping", label: "Cramping", plainLanguageDescription: "Cramp or spasm-like feeling", suggestedColorToken: "atlas-pomegranate", suggestedShape: "triangle", sensitiveCategory: false, defaultEnabled: true },
  { id: "nausea", label: "Nausea", plainLanguageDescription: "Stomach or gut unease", suggestedColorToken: "atlas-green", suggestedShape: "triangle", sensitiveCategory: false, defaultEnabled: true },
  { id: "dizziness_lightheadedness", label: "Dizziness / lightheadedness", plainLanguageDescription: "Balance or head-space shift", suggestedColorToken: "atlas-violet", suggestedShape: "hex", sensitiveCategory: false, defaultEnabled: true },
  { id: "shortness_of_breath_note", label: "Breathing note", plainLanguageDescription: "Breath feels restricted or labored", suggestedColorToken: "atlas-violet", suggestedShape: "square", sensitiveCategory: false, defaultEnabled: true },
  { id: "sensory_overload", label: "Sensory overload", plainLanguageDescription: "Too much input for the body", suggestedColorToken: "atlas-violet", suggestedShape: "hex", sensitiveCategory: false, defaultEnabled: true },
  { id: "tension", label: "Tension", plainLanguageDescription: "Held or clenched feeling", suggestedColorToken: "atlas-bronze", suggestedShape: "square", sensitiveCategory: false, defaultEnabled: true },
  { id: "emotional_body_sensation", label: "Emotional body sensation", plainLanguageDescription: "Feeling held in the body, not labeled as emotion", suggestedColorToken: "atlas-violet", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "mobility_limitation", label: "Mobility limitation", plainLanguageDescription: "Movement feels harder or blocked", suggestedColorToken: "atlas-bone", suggestedShape: "triangle", sensitiveCategory: false, defaultEnabled: true },
  { id: "injury_note", label: "Injury note", plainLanguageDescription: "Recent or recurring injury area", suggestedColorToken: "atlas-pomegranate", suggestedShape: "diamond", sensitiveCategory: false, defaultEnabled: true },
  { id: "skin_change_note", label: "Skin change note", plainLanguageDescription: "Texture, color, or surface change noticed", suggestedColorToken: "atlas-green", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "medication_effect_note", label: "Medication effect note", plainLanguageDescription: "Body observation near medication timing", suggestedColorToken: "atlas-bronze", suggestedShape: "hex", sensitiveCategory: true, defaultEnabled: false },
  { id: "nicotine_smoking_cessation_note", label: "Nicotine / cessation note", plainLanguageDescription: "Body shift while quitting nicotine", suggestedColorToken: "atlas-bronze", suggestedShape: "hex", sensitiveCategory: true, defaultEnabled: false },
  { id: "cannabis_effect_note", label: "Cannabis effect note", plainLanguageDescription: "Body observation you choose to record", suggestedColorToken: "atlas-green", suggestedShape: "hex", sensitiveCategory: true, defaultEnabled: false },
  { id: "workout_recovery_note", label: "Workout recovery note", plainLanguageDescription: "Post-movement body signal", suggestedColorToken: "atlas-green", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "sleep_related_note", label: "Sleep-related note", plainLanguageDescription: "Body state tied to rest", suggestedColorToken: "atlas-bone", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "hydration_food_related_note", label: "Hydration / food note", plainLanguageDescription: "Body state after eating or drinking", suggestedColorToken: "atlas-green", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
  { id: "menstruation_hormonal_note", label: "Menstruation / hormonal note", plainLanguageDescription: "Cycle or hormonal body context", suggestedColorToken: "atlas-violet", suggestedShape: "hex", sensitiveCategory: true, defaultEnabled: false },
  { id: "other", label: "Other", plainLanguageDescription: "Something else you want on the map", suggestedColorToken: "atlas-bone", suggestedShape: "circle", sensitiveCategory: false, defaultEnabled: true },
];

export function markerTypeLabel(id: string): string {
  return ASCLEPIAN_MARKER_TYPES.find((m) => m.id === id)?.label ?? id.replace(/_/g, " ");
}

export function markerTypeDef(id: string): MarkerTypeDef | undefined {
  return ASCLEPIAN_MARKER_TYPES.find((m) => m.id === id);
}

export function enabledMarkerTypes(sensitiveEnabled: boolean): MarkerTypeDef[] {
  return ASCLEPIAN_MARKER_TYPES.filter((m) => m.defaultEnabled || sensitiveEnabled);
}
