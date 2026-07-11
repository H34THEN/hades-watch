import type { AsclepianCheckInType } from "@/lib/arcane-tools/asclepian-atlas/types";

export type CheckInTypeDef = {
  id: AsclepianCheckInType;
  label: string;
  description: string;
};

export const ASCLEPIAN_CHECK_IN_TYPES: CheckInTypeDef[] = [
  {
    id: "quick_body_mark",
    label: "Quick Body Mark",
    description: "Place one or a few markers without a full check-in ritual.",
  },
  {
    id: "full_body_check_in",
    label: "Full Body Check-In",
    description: "A complete pass across orientations with global ratings and notes.",
  },
  {
    id: "workout_recovery",
    label: "Workout Recovery Map",
    description: "Record soreness, strain, mobility, and recovery signals after movement.",
  },
  {
    id: "medication_change",
    label: "Medication Change Log",
    description: "Track observations around medication timing or changes — no dosing advice.",
  },
  {
    id: "nicotine_smoking_cessation",
    label: "Nicotine / Smoking Cessation Body Log",
    description: "Cravings, restlessness, breathing sensations, and body shifts while quitting.",
  },
  {
    id: "cannabis_effect",
    label: "Cannabis Body Effect Log",
    description: "Before/after body observations — no encouragement or dosing guidance.",
  },
  {
    id: "disability_flare",
    label: "Disability / Flare Tracker",
    description: "Recurring areas, mobility barriers, fatigue, and flare patterns.",
  },
  {
    id: "emotional_body_signal",
    label: "Emotional Body Signal Map",
    description: "Chest tightness, stomach knots, tension, heaviness — body signals, not diagnoses.",
  },
  {
    id: "general",
    label: "General Check-In",
    description: "Flexible record when no other mode fits.",
  },
];

export function checkInTypeLabel(id: string): string {
  return ASCLEPIAN_CHECK_IN_TYPES.find((t) => t.id === id)?.label ?? id.replace(/_/g, " ");
}
