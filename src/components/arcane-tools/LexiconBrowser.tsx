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

const SOURCE_CONTEXT_FILTERS = [
  { id: "all", label: "All sources" },
  { id: "cyberpunk-genre", label: "Cyberpunk genre" },
  { id: "cyberpunk-red", label: "Cyberpunk RED" },
  { id: "cyberpunk-2077", label: "Cyberpunk 2077" },
  { id: "tabletop", label: "Tabletop" },
  { id: "video-game", label: "Video game" },
] as const;

type Props = {
  terms: GlitchLexiconTerm[];
  initialCategory?: string;
  initialSourceContext?: string;
};

export function LexiconBrowser({ terms, initialCategory, initialSourceContext }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory ?? "all");
  const [risk, setRisk] = useState("all");
  const [sourceContext, setSourceContext] = useState(initialSourceContext ?? "all");

  const filtered = useMemo(() => {
    let list = terms;
    if (category !== "all") list = list.filter((t) => t.category === category);
    if (risk !== "all") list = list.filter((t) => t.riskLevel === risk);
    if (sourceContext !== "all") {
      list = list.filter((t) => {
        const tags = parseJsonArray(t.tags).map((x) => x.toLowerCase());
        const platforms = parseJsonArray(t.platformContext).map((x) => x.toLowerCase());
        return tags.includes(sourceContext) || platforms.includes(sourceContext);
      });
    }
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        (t.normalizedTerm ?? "").includes(q) ||
        t.shortDefinition.toLowerCase().includes(q) ||
        parseJsonArray(t.tags).some((tag) => tag.toLowerCase().includes(q)),
    );
  }, [terms, category, risk, sourceContext, search]);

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
        <p className={styles.sectionLabel}>Reference context</p>
        <div className={styles.chipGrid}>
          {SOURCE_CONTEXT_FILTERS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={cn(styles.chip, sourceContext === s.id && styles.chipSelected)}
              onClick={() => setSourceContext(s.id)}
            >
              {s.label}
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
        {sourceContext.startsWith("cyberpunk") ? (
          <span className="block mt-1 text-xs">
            Cyberpunk RED / 2077 terms are reference glossary entries, not Hades Watch canon.
          </span>
        ) : null}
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
