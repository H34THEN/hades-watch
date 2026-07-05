"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { GlitchLexiconTerm } from "@/generated/prisma/client";
import { LexiconTermCard } from "@/components/arcane-tools/LexiconTermCard";
import styles from "@/components/arcane-tools/oracle.module.css";
import {
  GLITCH_LEXICON_CATEGORIES,
  RISK_LEVEL_LABELS,
  parseJsonArray,
} from "@/lib/arcane-tools/gl1tch-lexicon-types";
import { cn } from "@/lib/utils";

const RISK_FILTERS = ["all", "low", "contextual", "sensitive", "restricted"] as const;

export function LexiconBrowser({ terms }: { terms: GlitchLexiconTerm[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [risk, setRisk] = useState("all");

  const filtered = useMemo(() => {
    let list = terms;
    if (category !== "all") list = list.filter((t) => t.category === category);
    if (risk !== "all") list = list.filter((t) => t.riskLevel === risk);
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        (t.normalizedTerm ?? "").includes(q) ||
        t.shortDefinition.toLowerCase().includes(q) ||
        parseJsonArray(t.tags).some((tag) => tag.toLowerCase().includes(q)),
    );
  }, [terms, category, risk, search]);

  return (
    <div>
      <input
        type="search"
        placeholder="Search signals, keywords, definitions…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={cn(styles.input, "mb-4")}
      />

      <div className="mb-4">
        <p className={styles.sectionLabel}>Category</p>
        <div className={styles.chipGrid}>
          <button type="button" className={cn(styles.chip, category === "all" && styles.chipSelected)} onClick={() => setCategory("all")}>
            All
          </button>
          {GLITCH_LEXICON_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              className={cn(styles.chip, category === c.slug && styles.chipSelected)}
              onClick={() => setCategory(c.slug)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <p className={styles.sectionLabel}>Risk</p>
        <div className={styles.chipGrid}>
          {RISK_FILTERS.map((r) => (
            <button
              key={r}
              type="button"
              className={cn(styles.chip, risk === r && styles.chipSelected)}
              onClick={() => setRisk(r)}
            >
              {r === "all" ? "All" : RISK_LEVEL_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        {filtered.length} signal{filtered.length === 1 ? "" : "s"} in view.
      </p>

      <div className={styles.deckGrid}>
        {filtered.map((term) => (
          <LexiconTermCard key={term.id} term={term} />
        ))}
      </div>

      <p className="mt-6 text-sm">
        <Link href="/arcane-tools/gl1tch-lexicon/suggest" className="text-primary hover:underline">
          Suggest a signal for Archivist review
        </Link>
      </p>
    </div>
  );
}
