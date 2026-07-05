import type { CirceEmotionTaxonomy } from "@/generated/prisma/client";

export type TaxonomyTreeNode = {
  l1: string;
  l1Description: string | null;
  l2Groups: {
    l2: string;
    l3Options: string[];
  }[];
};

export function buildTaxonomyTree(rows: CirceEmotionTaxonomy[]): TaxonomyTreeNode[] {
  const l1Map = new Map<string, TaxonomyTreeNode>();

  for (const row of rows) {
    let node = l1Map.get(row.l1);
    if (!node) {
      node = { l1: row.l1, l1Description: row.l1Description, l2Groups: [] };
      l1Map.set(row.l1, node);
    }
    let l2Group = node.l2Groups.find((g) => g.l2 === row.l2);
    if (!l2Group) {
      l2Group = { l2: row.l2, l3Options: [] };
      node.l2Groups.push(l2Group);
    }
    if (!l2Group.l3Options.includes(row.l3)) {
      l2Group.l3Options.push(row.l3);
    }
  }

  return [...l1Map.values()].sort((a, b) => a.l1.localeCompare(b.l1));
}

export function formatEmotionalToneLabel(input: {
  emotionL1?: string | null;
  emotionL2?: string | null;
  emotionL3?: string | null;
  emotionalTone?: string | null;
}): string {
  if (input.emotionalTone) return input.emotionalTone;
  const parts = [input.emotionL3, input.emotionL2, input.emotionL1].filter(Boolean);
  return parts[0] ?? "";
}

export function buildEmotionalToneFromTaxonomy(input: {
  emotionL1?: string;
  emotionL2?: string;
  emotionL3?: string;
}): string | undefined {
  if (input.emotionL3 && !["skip", "pass", "none", "rather not say"].includes(input.emotionL3.toLowerCase())) {
    return input.emotionL3;
  }
  if (input.emotionL2) return input.emotionL2;
  if (input.emotionL1) return input.emotionL1;
  return undefined;
}

export const QUICK_TONE_OPTIONS = ["Not Sure", "Unknown", "Skip"] as const;

export function collectL3Options(tree: TaxonomyTreeNode[]): string[] {
  const set = new Set<string>();
  for (const node of tree) {
    for (const g of node.l2Groups) {
      for (const l3 of g.l3Options) set.add(l3);
    }
  }
  set.add("Not Sure");
  return [...set].sort((a, b) => a.localeCompare(b));
}
