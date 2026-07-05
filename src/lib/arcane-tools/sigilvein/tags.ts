export const SIGILVEIN_QUICK_TAGS = [
  "body",
  "dream",
  "work",
  "grief",
  "project",
  "relationship",
  "threshold",
  "recovery",
  "writing",
  "tabletop",
  "ritual",
  "daily",
] as const;

export type SigilveinQuickTag = (typeof SIGILVEIN_QUICK_TAGS)[number];

export function parseSigilveinTags(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter((t): t is string => typeof t === "string").map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

export function normalizeSigilveinTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tags) {
    const n = t.trim().toLowerCase().slice(0, 48);
    if (!n || seen.has(n)) continue;
    seen.add(n);
    out.push(n);
  }
  return out.slice(0, 20);
}
