import type { CirceEntry } from "@/generated/prisma/client";

export type CirceHelpfulnessRating =
  | "yes"
  | "a_little"
  | "not_sure"
  | "not_today"
  | "skipped";

export const HELPFULNESS_OPTIONS: { id: CirceHelpfulnessRating; label: string }[] = [
  { id: "yes", label: "Yes" },
  { id: "a_little", label: "A little" },
  { id: "not_sure", label: "Not sure" },
  { id: "not_today", label: "Not today" },
  { id: "skipped", label: "Skip" },
];

export function helpfulnessLabel(rating: string | null | undefined): string | null {
  if (!rating) return null;
  return HELPFULNESS_OPTIONS.find((o) => o.id === rating)?.label ?? rating;
}

export function regulationToolLabel(type: string | null | undefined): string {
  if (!type) return "Support session";
  const map: Record<string, string> = {
    breathing: "Breathing",
    "body-anchor": "Body Anchor",
    "54321": "5-4-3-2-1 Grounding",
    "sensory-reset": "Sensory Reset",
    "bilateral-tap": "Bilateral Tap",
  };
  return map[type] ?? type;
}

export type RegulationSessionInput = {
  regulationType: string;
  durationSec: number;
  completed: boolean;
  steps?: number;
  rounds?: number;
  paceMs?: number;
  sourceEntryId?: string;
  beforeIntensity?: number;
};

export function isRegulationEntry(entry: Pick<CirceEntry, "entryMode">): boolean {
  return entry.entryMode === "REGULATION";
}

export function formatRegulationSummary(entry: CirceEntry): string {
  const tool = regulationToolLabel(entry.regulationType);
  const parts = [tool];
  if (entry.regulationDurationSec != null) parts.push(`${entry.regulationDurationSec}s`);
  if (entry.regulationCompleted === false) parts.push("partial");
  return parts.join(" · ");
}

export function regulationSavedPath(entryId: string, sourceEntryId?: string): string {
  const base = `/arcane-tools/circe/regulate/saved/${entryId}`;
  if (sourceEntryId) return `${base}?sourceEntryId=${encodeURIComponent(sourceEntryId)}`;
  return base;
}

export function regulateToolHref(toolPath: string, sourceEntryId?: string): string {
  if (!sourceEntryId) return toolPath;
  return `${toolPath}?sourceEntryId=${encodeURIComponent(sourceEntryId)}`;
}
