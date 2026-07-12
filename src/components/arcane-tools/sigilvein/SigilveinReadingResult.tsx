"use client";

import { useState } from "react";
import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import { SigilveinSafetyDropdown } from "@/components/arcane-tools/sigilvein/SigilveinSafetyDropdown";
import { SigilveinSafetyNotice } from "@/components/arcane-tools/sigilvein/SigilveinSafetyNotice";
import {
  SigilveinCleanReadingView,
  SigilveinCleanViewToggle,
} from "@/components/arcane-tools/sigilvein/SigilveinCleanReadingView";
import { SigilveinScatterCast } from "@/components/arcane-tools/sigilvein/SigilveinScatterCast";
import styles from "@/components/arcane-tools/oracle.module.css";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { countOrientations, normalizeCastRunes, orientationLabel, shadowModeLabel } from "@/lib/arcane-tools/sigilvein/casting";
import { buildPositionGlyphTranslation, buildPositionVeinQuestion } from "@/lib/arcane-tools/sigilvein/position-interpretation";
import { exportReadingMarkdown } from "@/lib/arcane-tools/sigilvein/export";
import { castModeLabel, loadSigilveinSettings, runeCastSizePx } from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinDisplayMode, SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { SIGILVEIN_THEME_BY_SLUG } from "@/lib/arcane-tools/sigilvein/themes";
import { cn } from "@/lib/utils";

export function SigilveinReadingResult({
  reading,
  journalNotes,
  displayMode = "terminal",
  plainLanguage = false,
  showCulturalNotes = true,
  lowStim = false,
  isAuthenticated = false,
  onSave,
  saving = false,
  saveStatus,
  showScatterSummary = false,
  backgroundSlug,
  customBackgroundUrl,
  customBackgroundDataUrl,
  dimBackground = true,
  forceGlyphFallback = false,
  themeSlug,
  compactSafety = false,
  readingId,
  themeFallbackNote,
}: {
  reading: SigilveinReadingPayload;
  journalNotes?: string | null;
  displayMode?: SigilveinDisplayMode;
  plainLanguage?: boolean;
  showCulturalNotes?: boolean;
  lowStim?: boolean;
  isAuthenticated?: boolean;
  onSave?: () => void;
  saving?: boolean;
  saveStatus?: string | null;
  showScatterSummary?: boolean;
  backgroundSlug?: string;
  customBackgroundUrl?: string;
  customBackgroundDataUrl?: string;
  dimBackground?: boolean;
  forceGlyphFallback?: boolean;
  themeSlug?: string;
  compactSafety?: boolean;
  readingId?: string;
  themeFallbackNote?: string | null;
}) {
  const [cleanView, setCleanView] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  function toggle(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const castRunes = normalizeCastRunes(reading.castRunes);
  const orientations = countOrientations(castRunes);

  const exportDefaults = loadSigilveinSettings();

  async function handleCopy() {
    const md = exportReadingMarkdown(reading, {
      includeJournalNotes: exportDefaults.exportIncludeNotes,
      includeTags: exportDefaults.exportIncludeTags,
      includeCulturalNotes: exportDefaults.exportIncludeCulturalNotes,
      includeImageReferences: exportDefaults.exportIncludeImageReferences,
      journalNotes,
    });
    try {
      await navigator.clipboard.writeText(md);
      setCopyStatus("Copied as Markdown.");
    } catch {
      setCopyStatus("Could not copy.");
    }
  }

  function handleExportDownload() {
    const md = exportReadingMarkdown(reading, {
      includeJournalNotes: exportDefaults.exportIncludeNotes,
      includeTags: exportDefaults.exportIncludeTags,
      includeCulturalNotes: exportDefaults.exportIncludeCulturalNotes,
      includeImageReferences: exportDefaults.exportIncludeImageReferences,
      journalNotes,
    });
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sigilvein-${reading.spreadSlug}-${reading.generatedAt.replace(/[:.]/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const resolvedThemeSlug = themeSlug ?? reading.themeSlug ?? exportDefaults.runeImageTheme;
  const fallbackNote =
    themeFallbackNote ??
    (reading.themeSlug &&
    resolvedThemeSlug !== reading.themeSlug &&
    SIGILVEIN_THEME_BY_SLUG[reading.themeSlug]
      ? `Saved theme unavailable; showing ${SIGILVEIN_THEME_BY_SLUG[resolvedThemeSlug]?.displayName ?? resolvedThemeSlug}.`
      : null);

  if (cleanView) {
    return (
      <SigilveinCleanReadingView
        reading={reading}
        themeSlug={resolvedThemeSlug}
        journalNotes={journalNotes}
        readingId={readingId}
        onExit={() => setCleanView(false)}
        themeFallbackNote={fallbackNote}
      />
    );
  }

  return (
    <div className={cn(lowStim && styles.lowStim)}>
      {showScatterSummary && backgroundSlug ? (
        <section className="mb-6" aria-label="Cast pattern layout">
          <SigilveinScatterCast
            spreadSlug={reading.spreadSlug}
            castRunes={castRunes}
            seed={reading.generatedAt}
            backgroundSlug={backgroundSlug}
            customBackgroundUrl={customBackgroundUrl}
            customBackgroundDataUrl={customBackgroundDataUrl}
            dimBackground={dimBackground}
            lowStim={lowStim}
            forceGlyphFallback={forceGlyphFallback}
            showStatus={false}
            initialState="sorted"
            runeCastSizePx={runeCastSizePx(exportDefaults.runeCastSize)}
            themeSlug={resolvedThemeSlug}
          />
        </section>
      ) : null}

      <div className={cn(styles.panel, styles.panelAccent, "rounded-sm mb-6")}>
        <p className={styles.sectionLabel}>SIGILVEIN Signal Returned</p>
        <h2 className="mt-2 font-mono text-lg tracking-widest uppercase">{reading.spreadTitle}</h2>
        <p className="mt-2 text-xs text-muted-foreground">
          {new Date(reading.generatedAt).toLocaleString()} · {castModeLabel(reading.castMode)} ·{" "}
          {shadowModeLabel(reading.shadowMode)} · {orientations.shadow} shadow / {orientations.upright} clear
        </p>
        {reading.question ? (
          <p className="mt-3 text-sm">
            <span className="text-muted-foreground">Question / Intention:</span> {reading.question}
          </p>
        ) : null}
        {reading.summary ? (
          <p className="mt-4 text-sm border-t border-border pt-3">{reading.summary}</p>
        ) : null}
      </div>

      <div className="space-y-4">
        {castRunes.map((cast) => {
          const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
          if (!rune) return null;
          const isShadow = cast.orientation === "shadow";
          const meaning = isShadow ? rune.shadowMeaning : rune.uprightMeaning;
          const keywords = isShadow ? rune.shadowKeywords : rune.uprightKeywords;
          const key = `${cast.positionId}-${cast.runeSlug}`;
          const isOpen = expanded.has(key);
          const glyphTranslation = buildPositionGlyphTranslation({
            spreadSlug: reading.spreadSlug,
            runeSlug: cast.runeSlug,
            orientation: cast.orientation ?? "upright",
            positionLabel: cast.positionLabel,
            positionMeaning: cast.positionMeaning,
            plainLanguage,
          });
          const veinQuestion = buildPositionVeinQuestion(cast);

          return (
            <article key={key} className={styles.readingCard}>
              <p className={styles.readingPosition}>{cast.positionLabel}</p>
              <p className="mt-1 text-xs text-muted-foreground">{cast.positionMeaning}</p>
              <div className="mt-4 grid gap-4 md:grid-cols-[min(160px,100%)_1fr]">
                <SigilveinRuneIcon
                  runeSlug={rune.slug}
                  glyph={rune.unicodeGlyph}
                  runeName={rune.runeName}
                  variant="cast"
                  orientation={cast.orientation}
                  showFallbackFrame
                  forceFallback={forceGlyphFallback}
                  themeSlug={resolvedThemeSlug}
                  lowStim={lowStim}
                />
                <div>
                  <h3 className="text-base font-semibold">
                    {rune.unicodeGlyph} {rune.runeName} — {rune.hadesWatchTitle}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 inline-block font-mono text-xs tracking-widest uppercase px-2 py-1 border",
                      isShadow ? "border-primary/60 text-primary" : "border-border text-muted-foreground",
                    )}
                  >
                    {orientationLabel(cast.orientation)}
                  </p>
                  <div className={styles.keywordRow}>
                    {keywords.map((k) => (
                      <span key={k} className={styles.keyword}>
                        {k}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-sm">{plainLanguage ? simplifyText(meaning) : meaning}</p>
                  <div className="mt-3 rounded-sm border border-border/60 bg-card/30 p-3">
                    <p className={styles.sectionLabel}>Glyph Translation</p>
                    <p className="mt-2 text-sm">{glyphTranslation}</p>
                  </div>
                  <p className="mt-3 text-sm">
                    <span className={styles.sectionLabel}>Hades Watch Signal</span>
                    <br />
                    {rune.hadesWatchSignal}
                  </p>
                  <p className="mt-3 text-sm italic text-muted-foreground">
                    Vein Question: {veinQuestion}
                  </p>
                  {showCulturalNotes && rune.culturalNote ? (
                    <button
                      type="button"
                      className="mt-2 text-xs text-primary hover:underline"
                      onClick={() => toggle(key)}
                    >
                      {isOpen ? "Hide cultural note" : "Cultural / safety note"}
                    </button>
                  ) : null}
                  {isOpen && rune.culturalNote ? (
                    <p className="mt-2 text-xs text-muted-foreground border-t border-border pt-2">
                      {rune.culturalNote}
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs">
                    <Link href={`/arcane-tools/sigilvein/runes/${rune.slug}`} className="text-primary hover:underline">
                      View rune archive entry
                    </Link>
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {journalNotes ? (
        <div className={cn(styles.panel, "mt-4 rounded-sm")}>
          <p className={styles.sectionLabel}>Journal notes</p>
          <p className="mt-2 text-sm">{journalNotes}</p>
        </div>
      ) : null}

      {compactSafety ? (
        <SigilveinSafetyDropdown className="mb-3" />
      ) : (
        <SigilveinSafetyNotice compact={displayMode !== "plain"} />
      )}

      {!compactSafety ? (
        <p className="mt-4 text-xs text-muted-foreground">
          SIGILVEIN is a symbolic reflection tool, not a prediction engine. Take what is useful. Leave what is not.
        </p>
      ) : null}

      <div className={styles.stepNav}>
        <SigilveinCleanViewToggle onClick={() => setCleanView(true)} />
        {onSave && isAuthenticated ? (
          <CommandButton onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : "Save Private Reading"}
          </CommandButton>
        ) : onSave ? (
          <Link href="/login">
            <CommandButton>Log in to save this signal</CommandButton>
          </Link>
        ) : null}
        <CommandButton variant="secondary" onClick={handleCopy}>
          Copy Markdown
        </CommandButton>
        <CommandButton variant="secondary" onClick={handleExportDownload}>
          Export Markdown
        </CommandButton>
        <Link href="/arcane-tools/sigilvein/read">
          <CommandButton variant="secondary">New Cast</CommandButton>
        </Link>
        <Link href="/arcane-tools/sigilvein/runes">
          <CommandButton variant="secondary">Browse Rune Index</CommandButton>
        </Link>
      </div>
      {saveStatus ? <p className="mt-2 text-sm text-primary">{saveStatus}</p> : null}
      {copyStatus ? <p className="mt-2 text-sm text-muted-foreground">{copyStatus}</p> : null}
    </div>
  );
}

function simplifyText(text: string): string {
  return text.replace(/\bmay suggest\b/gi, "might relate to").replace(/\bmay reflect\b/gi, "could reflect");
}
