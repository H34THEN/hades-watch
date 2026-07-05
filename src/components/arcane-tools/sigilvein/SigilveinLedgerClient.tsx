"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { DeleteSigilveinReadingButton } from "@/components/arcane-tools/sigilvein/DeleteSigilveinReadingButton";
import { SigilveinExportPanel } from "@/components/arcane-tools/sigilvein/SigilveinExportPanel";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import styles from "@/components/arcane-tools/oracle.module.css";
import { countOrientations } from "@/lib/arcane-tools/sigilvein/casting";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { castModeLabel, loadSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import { SIGILVEIN_QUICK_TAGS } from "@/lib/arcane-tools/sigilvein/tags";
import type { SigilveinCastMode, SigilveinLedgerReading, SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "oldest" | "spread" | "rune-count";
type ViewMode = "list" | "grid" | "compact";

function ledgerToPayload(r: SigilveinLedgerReading): SigilveinReadingPayload {
  return {
    spreadSlug: r.spreadSlug,
    spreadTitle: r.spreadTitle,
    castMode: r.castMode as SigilveinCastMode,
    shadowMode: r.shadowMode as SigilveinReadingPayload["shadowMode"],
    displayMode: r.displayMode as SigilveinReadingPayload["displayMode"],
    question: r.question ?? undefined,
    intention: r.intention ?? undefined,
    castRunes: r.castRunes,
    summary: r.summary ?? undefined,
    generatedAt: r.createdAt,
  };
}

export function SigilveinLedgerClient({ readings }: { readings: SigilveinLedgerReading[] }) {
  const defaults = loadSigilveinSettings();
  const [query, setQuery] = useState("");
  const [spreadFilter, setSpreadFilter] = useState("");
  const [castFilter, setCastFilter] = useState("");
  const [shadowFilter, setShadowFilter] = useState<"" | "has-shadow" | "clear-only">("");
  const [tagFilter, setTagFilter] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<ViewMode>(defaults.defaultLedgerView);
  const [exportId, setExportId] = useState<string | null>(null);

  const spreads = useMemo(
    () => [...new Set(readings.map((r) => r.spreadSlug))].sort(),
    [readings],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = readings.filter((r) => {
      if (spreadFilter && r.spreadSlug !== spreadFilter) return false;
      if (castFilter && r.castMode !== castFilter) return false;
      const { shadow } = countOrientations(r.castRunes);
      if (shadowFilter === "has-shadow" && shadow === 0) return false;
      if (shadowFilter === "clear-only" && shadow > 0) return false;
      if (tagFilter && !r.tags.includes(tagFilter)) return false;
      if (!q) return true;
      const hay = [
        r.spreadTitle,
        r.question,
        r.intention,
        r.journalNotes,
        ...r.tags,
        ...r.castRunes.map((c) => {
          const rune = SIGILVEIN_RUNE_BY_SLUG[c.runeSlug];
          return [c.runeSlug, rune?.runeName, rune?.hadesWatchTitle].join(" ");
        }),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    list = [...list].sort((a, b) => {
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "spread") return a.spreadTitle.localeCompare(b.spreadTitle);
      if (sort === "rune-count") return b.castRunes.length - a.castRunes.length;
      return b.createdAt.localeCompare(a.createdAt);
    });
    return list;
  }, [readings, query, spreadFilter, castFilter, shadowFilter, tagFilter, sort]);

  const exportReading = exportId ? readings.find((r) => r.id === exportId) : null;

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">Signal Ledger entries are private by default.</p>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <label className="block text-sm">
          Search
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Question, rune, notes, tags…"
            className={cn(styles.input, "mt-1 w-full")}
          />
        </label>
        <label className="block text-sm">
          Spread
          <select
            value={spreadFilter}
            onChange={(e) => setSpreadFilter(e.target.value)}
            className={cn(styles.input, "mt-1 block w-full")}
          >
            <option value="">All spreads</option>
            {spreads.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Cast mode
          <select
            value={castFilter}
            onChange={(e) => setCastFilter(e.target.value)}
            className={cn(styles.input, "mt-1 block w-full")}
          >
            <option value="">All modes</option>
            <option value="random">Random</option>
            <option value="manual">Manual</option>
            <option value="daily_seeded">Daily Seeded</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={shadowFilter}
          onChange={(e) => setShadowFilter(e.target.value as typeof shadowFilter)}
          className={styles.input}
        >
          <option value="">Any shadow count</option>
          <option value="has-shadow">Has shadow</option>
          <option value="clear-only">Clear only</option>
        </select>
        <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} className={styles.input}>
          <option value="">All tags</option>
          {SIGILVEIN_QUICK_TAGS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={styles.input}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="spread">Spread</option>
          <option value="rune-count">Rune count</option>
        </select>
        <div className={styles.chipGrid}>
          {(["list", "grid", "compact"] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={cn(styles.chip, view === v && styles.chipSelected)}
              onClick={() => setView(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {filtered.length} of {readings.length} fragments
      </p>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No matching signals.{" "}
          <Link href="/arcane-tools/sigilvein/read" className="text-primary hover:underline">
            Open the vein
          </Link>
        </p>
      ) : (
        <ul className={cn(view === "grid" ? styles.deckGrid : "list-none space-y-3 p-0")}>
          {filtered.map((r) => {
            const { shadow, upright } = countOrientations(r.castRunes);

            return (
              <li key={r.id}>
                <article className={cn(styles.historyRow, view === "compact" && "py-2")}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className={styles.sectionLabel}>{r.spreadTitle}</p>
                    <span className="font-mono text-xs text-muted-foreground">
                      Private · {castModeLabel(r.castMode as SigilveinCastMode)} · {shadow} shadow / {upright}{" "}
                      clear
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{new Date(r.createdAt).toLocaleString()}</p>
                  {r.question ? <p className="mt-1 line-clamp-2 text-sm">{r.question}</p> : null}
                  {r.journalNotes ? (
                    <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">Note: {r.journalNotes}</p>
                  ) : null}
                  {r.tags.length ? (
                    <div className={styles.previewStrip}>
                      {r.tags.map((t) => (
                        <span key={t} className={styles.previewChip}>
                          {t}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.castRunes.slice(0, 9).map((cast) => {
                      const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
                      if (!rune) return null;
                      return (
                        <SigilveinRuneIcon
                          key={`${r.id}-${cast.positionId}`}
                          runeSlug={cast.runeSlug}
                          glyph={rune.unicodeGlyph}
                          runeName={rune.runeName}
                          variant="chip"
                          orientation={cast.orientation}
                        />
                      );
                    })}
                  </div>
                  <div className={cn(styles.stepNav, "mt-3")}>
                    <Link href={`/arcane-tools/sigilvein/reading/${r.id}`}>
                      <CommandButton>Open Detail</CommandButton>
                    </Link>
                    <CommandButton variant="secondary" onClick={() => setExportId(r.id)}>
                      Export
                    </CommandButton>
                    <DeleteSigilveinReadingButton readingId={r.id} />
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {exportReading ? (
        <SigilveinExportPanel
          reading={ledgerToPayload(exportReading)}
          journalNotes={exportReading.journalNotes}
          tags={exportReading.tags}
          onClose={() => setExportId(null)}
        />
      ) : null}
    </div>
  );
}
