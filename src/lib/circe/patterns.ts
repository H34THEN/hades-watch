import type { CirceEntry } from "@/generated/prisma/client";
import type { CircePatternObservation } from "@/lib/circe/types";

type EntrySlice = Pick<
  CirceEntry,
  | "bodyArea"
  | "emotionalTone"
  | "intensity"
  | "colorFamily"
  | "colorTemperature"
  | "colorSaturationLabel"
  | "entryMode"
  | "regulationType"
  | "createdAt"
>;

function tally(values: (string | null | undefined)[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const v of values) {
    if (!v || v === "Skip" || v === "Not Sure") continue;
    map.set(v, (map.get(v) ?? 0) + 1);
  }
  return map;
}

function topFromMap(map: Map<string, number>, min = 2): { key: string; count: number } | null {
  let best: { key: string; count: number } | null = null;
  for (const [key, count] of map) {
    if (count < min) continue;
    if (!best || count > best.count) best = { key, count };
  }
  return best;
}

export function computePatterns(entries: EntrySlice[], periodLabel: string): CircePatternObservation[] {
  const observations: CircePatternObservation[] = [];

  const bodyTop = topFromMap(tally(entries.map((e) => e.bodyArea)));
  if (bodyTop) {
    observations.push({
      id: "body-repeat",
      label: `${bodyTop.key} appeared ${bodyTop.count} times ${periodLabel}.`,
      detail: "This is only an observation.",
    });
  }

  const toneTop = topFromMap(tally(entries.map((e) => e.emotionalTone)));
  if (toneTop) {
    observations.push({
      id: "tone-repeat",
      label: `${toneTop.key} appeared ${toneTop.count} times in recent entries.`,
      detail: "This is only an observation.",
    });
  }

  const highIntensity = entries.filter((e) => (e.intensity ?? 0) >= 8).length;
  if (highIntensity >= 2) {
    observations.push({
      id: "high-intensity",
      label: `${highIntensity} recent entries reached strong intensity.`,
      detail: "No need to decide what it means yet.",
    });
  }

  const satLabels = entries.map((e) => e.colorSaturationLabel).filter(Boolean);
  const mutedCount = satLabels.filter((s) => s === "muted").length;
  if (mutedCount >= 3) {
    observations.push({
      id: "color-muted",
      label: "Your recent colors have been mostly muted.",
      detail: "Only you decide what your colors mean.",
    });
  }

  const tempMap = tally(entries.map((e) => e.colorTemperature));
  const tempTop = topFromMap(tempMap, 3);
  if (tempTop && tempTop.key !== "neutral") {
    observations.push({
      id: "color-temp",
      label: `Recent colors trend ${tempTop.key}.`,
      detail: "This is only an observation.",
    });
  }

  const regulationCount = entries.filter((e) => e.entryMode === "REGULATION").length;
  if (regulationCount >= 1) {
    observations.push({
      id: "regulation-use",
      label: `Regulation was used ${regulationCount} time${regulationCount === 1 ? "" : "s"} ${periodLabel}.`,
      detail: "You can regulate now, review later, or go home.",
    });
  }

  return observations;
}
