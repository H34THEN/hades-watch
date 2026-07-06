"use client";

import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import styles from "@/components/arcane-tools/oracle.module.css";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import {
  getVisibleSigilveinThemes,
  isSigilveinThemeSelectable,
  SIGILVEIN_RUNE_THEMES,
} from "@/lib/arcane-tools/sigilvein/themes";
import { loadSigilveinSettings, saveSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function SigilveinThemePicker() {
  const { unlockedKeys, themeSlug, themeFallbackMessage } = useSigilveinTheme();
  const [status, setStatus] = useState<string | null>(null);

  const visibleThemes = getVisibleSigilveinThemes(unlockedKeys, false);

  function handleSelect(slug: string) {
    const theme = SIGILVEIN_RUNE_THEMES.find((t) => t.slug === slug);
    if (!theme || !isSigilveinThemeSelectable(theme, unlockedKeys)) {
      setStatus("This theme is locked.");
      return;
    }
    const next = { ...loadSigilveinSettings(), runeImageTheme: slug };
    saveSigilveinSettings(next);
    setStatus("Theme saved locally.");
    window.location.reload();
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Rune image themes change SIGILVEIN visuals only — rune meanings stay the same.
      </p>
      {themeFallbackMessage ? (
        <p className="text-xs text-amber-600/90">{themeFallbackMessage}</p>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        {visibleThemes.map((theme) => {
          const unlocked = isSigilveinThemeSelectable(theme, unlockedKeys);
          const rune = SIGILVEIN_RUNE_BY_SLUG[theme.previewRuneSlug];
          const isActive = themeSlug === theme.slug;

          return (
            <article
              key={theme.slug}
              className={cn(
                styles.panel,
                "rounded-sm p-4",
                isActive && styles.panelAccent,
                !unlocked && "opacity-70",
              )}
            >
              <div className="flex gap-3 items-start">
                {rune ? (
                  <SigilveinRuneIcon
                    runeSlug={rune.slug}
                    glyph={rune.unicodeGlyph}
                    runeName={rune.runeName}
                    variant="grid"
                    themeSlug={unlocked ? theme.slug : "eva-theme"}
                  />
                ) : null}
                <div className="flex-1 min-w-0">
                  <p className={styles.sectionLabel}>{theme.displayName}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{theme.description}</p>
                  <p className="mt-2 font-mono text-xs uppercase tracking-widest">
                    {theme.availability === "default"
                      ? "Default"
                      : unlocked
                        ? "Unlocked"
                        : "Locked"}
                  </p>
                  {!unlocked && theme.emptyStateCopy ? (
                    <p className="mt-2 text-xs text-muted-foreground">{theme.emptyStateCopy}</p>
                  ) : null}
                  {unlocked ? (
                    <button
                      type="button"
                      className={cn(styles.chip, "mt-3", isActive && styles.chipSelected)}
                      onClick={() => handleSelect(theme.slug)}
                      disabled={isActive}
                    >
                      {isActive ? "Selected" : "Use theme"}
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section className={cn(styles.panel, "rounded-sm p-4")}>
        <p className={styles.sectionLabel}>Unlocked Rune Themes</p>
        <ul className="mt-2 space-y-2 text-sm">
          <li>EVA Theme — Default (always available)</li>
          {SIGILVEIN_RUNE_THEMES.filter((t) => t.availability === "unlockable").map((theme) => {
            const unlocked = isSigilveinThemeSelectable(theme, unlockedKeys);
            return (
              <li key={theme.slug}>
                {theme.displayName}: {unlocked ? "Unlocked through Hades Watch awards." : "Locked"}
                {!unlocked ? (
                  <span className="block text-xs text-muted-foreground mt-1">
                    Complete missions, quests, volunteer jobs, or receive a leadership award to unlock
                    this rune theme.
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      {status ? <p className="text-sm text-primary">{status}</p> : null}
    </div>
  );
}
