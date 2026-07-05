import type { CirceEntry } from "@/generated/prisma/client";
import type { CircePatternCategory, CircePatternObservation } from "@/lib/circe/types";

type EntrySlice = Pick<
  CirceEntry,
  | "bodyArea"
  | "bodySensation"
  | "emotionalTone"
  | "emotionL1"
  | "emotionL2"
  | "intensity"
  | "colorFamily"
  | "colorTemperature"
  | "colorSaturationLabel"
  | "colorBrightnessLabel"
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

function reviewHref(params: Record<string, string>): string {
  const q = new URLSearchParams(params);
  return `/arcane-tools/circe/review?${q.toString()}`;
}

export function computePatterns(
  entries: EntrySlice[],
  periodLabel: string,
  category: CircePatternCategory = "all",
): CircePatternObservation[] {
  const observations: CircePatternObservation[] = [];
  const include = (cat: CircePatternCategory) => category === "all" || category === cat;

  if (include("body")) {
    const bodyTop = topFromMap(tally(entries.map((e) => e.bodyArea)));
    if (bodyTop) {
      observations.push({
        id: "body-repeat",
        category: "body",
        label: `${bodyTop.key} appeared ${bodyTop.count} times ${periodLabel}.`,
        detail: "This is only an observation.",
        reviewHref: reviewHref({ bodyArea: bodyTop.key, filter: "week" }),
      });
    }
  }

  if (include("tone")) {
    const l1Top = topFromMap(tally(entries.map((e) => e.emotionL1)));
    if (l1Top) {
      observations.push({
        id: "l1-repeat",
        category: "tone",
        label: `${l1Top.key} appeared in ${l1Top.count} recent records.`,
        detail: "This is only an observation.",
        reviewHref: reviewHref({ emotionL1: l1Top.key }),
      });
    }

    const toneTop = topFromMap(tally(entries.map((e) => e.emotionalTone)));
    if (toneTop) {
      observations.push({
        id: "tone-repeat",
        category: "tone",
        label: `${toneTop.key} appeared ${toneTop.count} times in recent entries.`,
        detail: "This is only an observation.",
        reviewHref: reviewHref({ emotionalTone: toneTop.key }),
      });
    }
  }

  if (include("intensity")) {
    const highIntensity = entries.filter((e) => (e.intensity ?? 0) >= 8).length;
    if (highIntensity >= 2) {
      observations.push({
        id: "high-intensity",
        category: "intensity",
        label: `High intensity appeared ${highIntensity} times ${periodLabel}.`,
        detail: "No need to decide what it means yet.",
        reviewHref: reviewHref({ intensityMin: "8" }),
      });
    }
  }

  if (include("color")) {
    const satLabels = entries.map((e) => e.colorSaturationLabel).filter(Boolean);
    const mutedCount = satLabels.filter((s) => s === "muted").length;
    if (mutedCount >= 3) {
      observations.push({
        id: "color-muted",
        category: "color",
        label: "Your recent colors have been mostly muted.",
        detail: "Only you decide what your colors mean.",
      });
    }

    const familyTop = topFromMap(tally(entries.map((e) => e.colorFamily)), 3);
    if (familyTop) {
      observations.push({
        id: "color-family",
        category: "color",
        label: `${familyTop.key} tones appeared often in recent colors.`,
        detail: "This is only an observation.",
        reviewHref: reviewHref({ colorFamily: familyTop.key }),
      });
    }

    const tempMap = tally(entries.map((e) => e.colorTemperature));
    const tempTop = topFromMap(tempMap, 3);
    if (tempTop && tempTop.key !== "neutral") {
      observations.push({
        id: "color-temp",
        category: "color",
        label: `Recent colors trend ${tempTop.key}.`,
        detail: "This is only an observation.",
        reviewHref: reviewHref({ colorTemperature: tempTop.key }),
      });
    }
  }

  if (include("regulation")) {
    const regulationCount = entries.filter((e) => e.entryMode === "REGULATION").length;
    if (regulationCount >= 1) {
      observations.push({
        id: "regulation-use",
        category: "regulation",
        label: `Regulation was used ${regulationCount} time${regulationCount === 1 ? "" : "s"} ${periodLabel}.`,
        detail: "You can regulate now, review later, or go home.",
        reviewHref: reviewHref({ entryMode: "REGULATION", filter: "week" }),
      });
    }
  }

  return observations;
}
