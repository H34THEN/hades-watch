"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import { SigilveinSafetyNotice } from "@/components/arcane-tools/sigilvein/SigilveinSafetyNotice";
import styles from "@/components/arcane-tools/oracle.module.css";
import { SIGILVEIN_AETTS, SIGILVEIN_RUNES } from "@/lib/arcane-tools/sigilvein/runes";
import type { SigilveinAett } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export function SigilveinRuneIndex() {
  const [query, setQuery] = useState("");
  const [aett, setAett] = useState<SigilveinAett | "all">("all");
  const [view, setView] = useState<"grid" | "list">("grid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SIGILVEIN_RUNES.filter((rune) => {
      if (aett !== "all" && rune.aett !== aett) return false;
      if (!q) return true;
      const hay = [
        rune.runeName,
        rune.slug,
        rune.hadesWatchTitle,
        ...rune.coreKeywords,
        ...rune.uprightKeywords,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, aett]);

  return (
    <div>
      <SigilveinSafetyNotice compact />
      <div className="mt-4 flex flex-wrap gap-3 items-end">
        <label className="text-sm flex-1 min-w-[200px]">
          Search
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, keyword, Hades Watch title…"
            className={cn(styles.input, "mt-1 w-full")}
          />
        </label>
        <label className="text-sm">
          Aett
          <select
            value={aett}
            onChange={(e) => setAett(e.target.value as SigilveinAett | "all")}
            className={cn(styles.input, "mt-1 block")}
          >
            <option value="all">All Aetts</option>
            {SIGILVEIN_AETTS.map((a) => (
              <option key={a.slug} value={a.slug}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <div className={styles.chipGrid}>
          <button
            type="button"
            className={cn(styles.chip, view === "grid" && styles.chipSelected)}
            onClick={() => setView("grid")}
          >
            Grid
          </button>
          <button
            type="button"
            className={cn(styles.chip, view === "list" && styles.chipSelected)}
            onClick={() => setView("list")}
          >
            List
          </button>
        </div>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">{filtered.length} of 24 Elder Futhark glyphs</p>

      <ul
        className={cn(
          "mt-4",
          view === "grid" ? styles.deckGrid : "space-y-2 list-none p-0",
        )}
      >
        {filtered.map((rune) => (
          <li key={rune.slug}>
            <Link href={`/arcane-tools/sigilvein/runes/${rune.slug}`} className={styles.cardLink}>
              <article
                className={cn(
                  styles.panel,
                  styles.actionCard,
                  "rounded-sm h-full",
                  view === "list" && "flex items-center gap-4 p-3",
                )}
              >
                <SigilveinRuneIcon
                  runeSlug={rune.slug}
                  glyph={rune.unicodeGlyph}
                  runeName={rune.runeName}
                  variant="grid"
                />
                <div className={view === "list" ? "flex-1" : "mt-3"}>
                  <p className={styles.actionLabel}>{rune.aett} aett</p>
                  <h3 className={styles.actionTitle}>
                    {rune.unicodeGlyph} {rune.runeName}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{rune.hadesWatchTitle}</p>
                  <div className={`${styles.previewStrip} mt-2`}>
                    {rune.coreKeywords.slice(0, 4).map((k) => (
                      <span key={k} className={styles.previewChip}>
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
