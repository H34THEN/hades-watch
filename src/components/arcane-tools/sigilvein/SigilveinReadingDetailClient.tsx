"use client";

import { useState } from "react";
import { SigilveinCirceEchoButton } from "@/components/arcane-tools/sigilvein/SigilveinCirceEchoButton";
import { SigilveinExportPanel } from "@/components/arcane-tools/sigilvein/SigilveinExportPanel";
import { SigilveinReadingResult } from "@/components/arcane-tools/sigilvein/SigilveinReadingResult";
import { SigilveinScatterCast } from "@/components/arcane-tools/sigilvein/SigilveinScatterCast";
import styles from "@/components/arcane-tools/oracle.module.css";
import { loadSigilveinSettings, runeCastSizePx } from "@/lib/arcane-tools/sigilvein/settings";
import { resolveSigilveinRuneTheme, SIGILVEIN_THEME_BY_SLUG } from "@/lib/arcane-tools/sigilvein/themes";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

type ReplayMode = "readable" | "visual" | "scatter";

export function SigilveinReadingDetailClient({
  reading,
  readingId,
  journalNotes,
  tags,
}: {
  reading: SigilveinReadingPayload;
  readingId: string;
  journalNotes?: string | null;
  tags: string[];
}) {
  const settings = loadSigilveinSettings();
  const { unlockedKeys } = useSigilveinTheme();
  const [mode, setMode] = useState<ReplayMode>("readable");

  const archivedTheme = resolveSigilveinRuneTheme(
    reading.themeSlug ?? settings.runeImageTheme,
    unlockedKeys,
  );

  const scatterSeed = readingId;
  const lowStim = !settings.replayScatterAnimation;

  return (
    <div className="space-y-6">
      <div className={styles.chipGrid}>
        {(
          [
            ["readable", "Readable Result"],
            ["visual", "Visual Spread"],
            ["scatter", "Replay Scatter"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={cn(styles.chip, mode === id && styles.chipSelected)}
            onClick={() => setMode(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "scatter" ? (
        <p className="text-xs text-muted-foreground">
          Replay is visual only. It does not recast the glyphs.
        </p>
      ) : null}

      {mode === "readable" ? (
        <SigilveinReadingResult
          reading={reading}
          journalNotes={journalNotes}
          displayMode={reading.displayMode}
          showCulturalNotes={settings.showCulturalNotes}
          plainLanguage={settings.plainLanguageMode}
          lowStim={settings.cardAnimation === "off"}
          isAuthenticated
          forceGlyphFallback={settings.forceGlyphFallback}
          themeSlug={archivedTheme}
          readingId={readingId}
          themeFallbackNote={
            reading.themeSlug && reading.themeSlug !== archivedTheme
              ? `Saved theme unavailable; showing ${SIGILVEIN_THEME_BY_SLUG[archivedTheme]?.displayName ?? archivedTheme}.`
              : !reading.themeSlug
                ? "Legacy reading without saved theme; using current preference."
                : null
          }
        />
      ) : null}

      {mode === "visual" ? (
        <section aria-label="Visual spread replay">
          <SigilveinScatterCast
            spreadSlug={reading.spreadSlug}
            castRunes={reading.castRunes}
            seed={scatterSeed}
            backgroundSlug={settings.castingBackgroundSlug}
            customBackgroundUrl={settings.customBackgroundUrl}
            customBackgroundDataUrl={settings.customBackgroundDataUrl}
            dimBackground={settings.dimBackground}
            lowStim
            forceGlyphFallback={settings.forceGlyphFallback}
            showStatus={false}
            initialState="sorted"
            themeSlug={archivedTheme}
            runeCastSizePx={runeCastSizePx(settings.runeCastSize)}
          />
        </section>
      ) : null}

      {mode === "scatter" ? (
        <section aria-label="Scatter replay">
          <SigilveinScatterCast
            spreadSlug={reading.spreadSlug}
            castRunes={reading.castRunes}
            seed={scatterSeed}
            backgroundSlug={settings.castingBackgroundSlug}
            customBackgroundUrl={settings.customBackgroundUrl}
            customBackgroundDataUrl={settings.customBackgroundDataUrl}
            dimBackground={settings.dimBackground}
            lowStim={lowStim}
            forceGlyphFallback={settings.forceGlyphFallback}
            showStatus
            initialState={lowStim ? "sorted" : "idle"}
            replayAutoOrganize={settings.replayScatterAnimation && !lowStim}
            themeSlug={archivedTheme}
            runeCastSizePx={runeCastSizePx(settings.runeCastSize)}
          />
        </section>
      ) : null}

      {mode !== "readable" ? (
        <SigilveinExportPanel reading={reading} journalNotes={journalNotes} tags={tags} />
      ) : null}

      {settings.enableCirceJournalEcho ? (
        <SigilveinCirceEchoButton reading={reading} journalNotes={journalNotes} />
      ) : null}
    </div>
  );
}
