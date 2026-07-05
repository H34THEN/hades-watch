import type { CirceEntry } from "@/generated/prisma/client";
import { formatColorObservation } from "@/lib/circe/color-traits";

type ReflectionContext = {
  entry: Pick<
    CirceEntry,
    | "bodyArea"
    | "bodySensation"
    | "intensity"
    | "emotionalTone"
    | "emotionL1"
    | "colorHex"
    | "colorTemperature"
    | "colorBrightnessLabel"
    | "colorSaturationLabel"
    | "colorFamily"
  >;
  recentEntries: Pick<CirceEntry, "bodyArea" | "emotionalTone" | "intensity">[];
};

function countRecent(
  entries: Pick<CirceEntry, "bodyArea" | "emotionalTone">[],
  field: "bodyArea" | "emotionalTone",
  value: string | null | undefined,
): number {
  if (!value || value === "Skip" || value === "Not Sure") return 0;
  return entries.filter((e) => e[field] === value).length;
}

export function generateReflection(ctx: ReflectionContext): string {
  const { entry, recentEntries } = ctx;

  if (entry.intensity != null && entry.intensity >= 8) {
    return "Your body has been heard. No need to decide what it means yet.";
  }

  const bodyRepeats = countRecent(recentEntries, "bodyArea", entry.bodyArea);
  if (bodyRepeats >= 2 && entry.bodyArea && entry.bodyArea !== "Skip") {
    return `${entry.bodyArea} showed up strongly today. This is only an observation.`;
  }

  const toneRepeats = countRecent(recentEntries, "emotionalTone", entry.emotionalTone);
  if (toneRepeats >= 2 && entry.emotionalTone && !["Skip", "Not Sure", "Unknown"].includes(entry.emotionalTone)) {
    return `${entry.emotionalTone} appeared in recent entries. No need to decide what it means yet.`;
  }

  if (entry.emotionL1 && entry.emotionL1 !== "Body-Led / Unknown") {
    return `I saved this with you. ${entry.emotionL1} was nearby. Quiet records are allowed.`;
  }

  if (entry.bodyArea && entry.bodyArea !== "Skip" && entry.emotionalTone && entry.emotionalTone !== "Skip") {
    return `I saved this with you — ${entry.bodyArea}, ${entry.emotionalTone}. Quiet records are allowed.`;
  }

  if (
    entry.colorFamily &&
    entry.colorTemperature &&
    entry.colorBrightnessLabel &&
    entry.colorSaturationLabel
  ) {
    return formatColorObservation({
      hue: 0,
      saturation: 0,
      value: 0,
      colorFamily: entry.colorFamily,
      colorTemperature: entry.colorTemperature,
      brightnessLabel: entry.colorBrightnessLabel,
      saturationLabel: entry.colorSaturationLabel,
    });
  }

  return "I saved this with you.";
}

export function pickDailyCompanionLine(userId: string, dateKey: string): string {
  const lines = [
    "Ready when you are.",
    "Start with the body.",
    "Quiet records are allowed.",
    "No need to decide what it means yet.",
  ];
  const seed = `${userId}:${dateKey}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return lines[hash % lines.length]!;
}
