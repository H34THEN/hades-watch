export type ContextTagDef = {
  id: string;
  label: string;
  sensitive: boolean;
  defaultEnabled: boolean;
};

export const ASCLEPIAN_CONTEXT_TAGS: ContextTagDef[] = [
  { id: "pain", label: "Pain", sensitive: false, defaultEnabled: true },
  { id: "workout", label: "Workout", sensitive: false, defaultEnabled: true },
  { id: "medication", label: "Medication", sensitive: true, defaultEnabled: false },
  { id: "new_medication", label: "New medication", sensitive: true, defaultEnabled: false },
  { id: "stopped_medication", label: "Stopped medication", sensitive: true, defaultEnabled: false },
  { id: "nicotine", label: "Nicotine", sensitive: true, defaultEnabled: false },
  { id: "quitting_cigarettes", label: "Quitting cigarettes", sensitive: true, defaultEnabled: false },
  { id: "cannabis", label: "Cannabis", sensitive: true, defaultEnabled: false },
  { id: "caffeine", label: "Caffeine", sensitive: false, defaultEnabled: true },
  { id: "sleep", label: "Sleep", sensitive: false, defaultEnabled: true },
  { id: "food", label: "Food", sensitive: false, defaultEnabled: true },
  { id: "hydration", label: "Hydration", sensitive: false, defaultEnabled: true },
  { id: "stress", label: "Stress", sensitive: false, defaultEnabled: true },
  { id: "anxiety", label: "Anxiety", sensitive: false, defaultEnabled: true },
  { id: "depression", label: "Depression", sensitive: false, defaultEnabled: true },
  { id: "sensory_overload", label: "Sensory overload", sensitive: false, defaultEnabled: true },
  { id: "social", label: "Social", sensitive: false, defaultEnabled: true },
  { id: "work", label: "Work", sensitive: false, defaultEnabled: true },
  { id: "school", label: "School", sensitive: false, defaultEnabled: true },
  { id: "disability", label: "Disability", sensitive: false, defaultEnabled: true },
  { id: "chronic_pain", label: "Chronic pain", sensitive: false, defaultEnabled: true },
  { id: "mobility", label: "Mobility", sensitive: false, defaultEnabled: true },
  { id: "injury", label: "Injury", sensitive: false, defaultEnabled: true },
  { id: "recovery", label: "Recovery", sensitive: false, defaultEnabled: true },
  { id: "migraine", label: "Migraine", sensitive: false, defaultEnabled: true },
  { id: "stomach", label: "Stomach", sensitive: false, defaultEnabled: true },
  { id: "breathing", label: "Breathing", sensitive: false, defaultEnabled: true },
  { id: "skin", label: "Skin", sensitive: false, defaultEnabled: true },
  { id: "joint", label: "Joint", sensitive: false, defaultEnabled: true },
  { id: "muscle", label: "Muscle", sensitive: false, defaultEnabled: true },
  { id: "nerve", label: "Nerve", sensitive: false, defaultEnabled: true },
  { id: "fatigue", label: "Fatigue", sensitive: false, defaultEnabled: true },
  { id: "flare", label: "Flare", sensitive: false, defaultEnabled: true },
  { id: "period_hormonal", label: "Period / hormonal", sensitive: true, defaultEnabled: false },
  { id: "weather", label: "Weather", sensitive: false, defaultEnabled: true },
  { id: "travel", label: "Travel", sensitive: false, defaultEnabled: true },
  { id: "heat", label: "Heat", sensitive: false, defaultEnabled: true },
  { id: "cold", label: "Cold", sensitive: false, defaultEnabled: true },
  { id: "unknown", label: "Unknown", sensitive: false, defaultEnabled: true },
  { id: "custom", label: "Custom", sensitive: false, defaultEnabled: true },
];

export function enabledContextTags(sensitiveEnabled: boolean): ContextTagDef[] {
  return ASCLEPIAN_CONTEXT_TAGS.filter((t) => t.defaultEnabled || sensitiveEnabled);
}

export function contextTagLabel(id: string): string {
  return ASCLEPIAN_CONTEXT_TAGS.find((t) => t.id === id)?.label ?? id.replace(/_/g, " ");
}
