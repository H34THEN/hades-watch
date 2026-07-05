import type { CirceEmotionTaxonomy, CirceEntry } from "@/generated/prisma/client";

export type CirceCodexEntry = CirceEmotionTaxonomy & {
  usageCount: number;
  recentColorHexes: string[];
  bodyEchoes: { area: string; count: number }[];
  intensityMin: number | null;
  intensityMax: number | null;
  regulationTools: string[];
};

export type CirceCodexDetail = CirceCodexEntry & {
  recentEntryIds: string[];
};

function tallyStrings(values: (string | null | undefined)[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const v of values) {
    if (!v || v === "Skip") continue;
    m.set(v, (m.get(v) ?? 0) + 1);
  }
  return m;
}

function matchesTaxonomy(entry: CirceEntry, row: CirceEmotionTaxonomy): boolean {
  if (entry.emotionL3 === row.l3) return true;
  if (entry.emotionL2 === row.l2 && entry.emotionL1 === row.l1) return true;
  if (entry.emotionL1 === row.l1 && !entry.emotionL2 && !entry.emotionL3) return true;
  if (entry.emotionalTone === row.l3) return true;
  return false;
}

export function buildCodexFromTaxonomy(
  taxonomy: CirceEmotionTaxonomy[],
  userEntries: CirceEntry[],
): CirceCodexEntry[] {
  return taxonomy.map((row) => {
    const matched = userEntries.filter((e) => matchesTaxonomy(e, row));
    const colorSeen = new Set<string>();
    const recentColorHexes: string[] = [];
    for (const e of matched) {
      if (!e.colorHex || colorSeen.has(e.colorHex)) continue;
      colorSeen.add(e.colorHex);
      recentColorHexes.push(e.colorHex);
      if (recentColorHexes.length >= 5) break;
    }

    const bodyMap = tallyStrings(matched.map((e) => e.bodyArea));
    const bodyEchoes = [...bodyMap.entries()]
      .map(([area, count]) => ({ area, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const intensities = matched.map((e) => e.intensity).filter((i): i is number => i != null);
    const regulationTools = [
      ...new Set(
        matched.filter((e) => e.entryMode === "REGULATION" && e.regulationType).map((e) => e.regulationType!),
      ),
    ];

    return {
      ...row,
      usageCount: matched.length,
      recentColorHexes,
      bodyEchoes,
      intensityMin: intensities.length ? Math.min(...intensities) : null,
      intensityMax: intensities.length ? Math.max(...intensities) : null,
      regulationTools,
    };
  });
}

export function buildCodexDetail(
  row: CirceEmotionTaxonomy,
  userEntries: CirceEntry[],
): CirceCodexDetail {
  const matched = userEntries.filter((e) => matchesTaxonomy(e, row));
  const base = buildCodexFromTaxonomy([row], userEntries)[0];
  return {
    ...base,
    recentEntryIds: matched.slice(0, 8).map((e) => e.id),
  };
}

export function filterCodex(
  entries: CirceCodexEntry[],
  opts: { l1?: string; q?: string },
): CirceCodexEntry[] {
  let list = entries;
  if (opts.l1) list = list.filter((e) => e.l1 === opts.l1);
  if (opts.q?.trim()) {
    const needle = opts.q.trim().toLowerCase();
    list = list.filter(
      (e) =>
        e.l1.toLowerCase().includes(needle) ||
        e.l2.toLowerCase().includes(needle) ||
        e.l3.toLowerCase().includes(needle),
    );
  }
  return list.sort((a, b) => b.usageCount - a.usageCount || a.sortOrder - b.sortOrder);
}

export function codexL1Families(entries: CirceCodexEntry[]): string[] {
  return [...new Set(entries.map((e) => e.l1))].sort();
}
