"use client";

import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import { SigilveinThemeSelect } from "@/components/arcane-tools/sigilvein/SigilveinThemeSelect";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import {
  getVisibleSigilveinThemes,
  isSigilveinThemeSelectable,
  SIGILVEIN_RUNE_THEMES,
} from "@/lib/arcane-tools/sigilvein/themes";
import { cn } from "@/lib/utils";

const SETTINGS_PREVIEW_RUNES = ["fehu", "ansuz", "algiz"] as const;

export function SigilveinThemePicker() {
  const { unlockedKeys } = useSigilveinTheme();
  const visibleThemes = getVisibleSigilveinThemes(unlockedKeys, false);
  const lockedUnlockable = SIGILVEIN_RUNE_THEMES.filter(
    (t) => t.availability === "unlockable" && !isSigilveinThemeSelectable(t, unlockedKeys),
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Rune image themes change SIGILVEIN visuals only — rune meanings stay the same.
      </p>

      <section className={cn(styles.panel, "rounded-sm p-4 space-y-4")}>
        <p className={styles.sectionLabel}>Theme comparison</p>
        <div className="grid gap-4 md:grid-cols-2">
          {visibleThemes.map((theme) => (
            <article key={theme.slug} className={sigilStyles.themePreviewCard}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{theme.displayName}</p>
                <span className={sigilStyles.themePreviewBadge}>Included</span>
              </div>
              <div className={sigilStyles.themePreviewStrip}>
                {SETTINGS_PREVIEW_RUNES.map((slug) => {
                  const rune = SIGILVEIN_RUNE_BY_SLUG[slug];
                  if (!rune) return null;
                  return (
                    <SigilveinRuneIcon
                      key={`${theme.slug}-${slug}`}
                      runeSlug={rune.slug}
                      glyph={rune.unicodeGlyph}
                      runeName={rune.runeName}
                      variant="chip"
                      themeSlug={theme.slug}
                    />
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{theme.description}</p>
            </article>
          ))}
        </div>
      </section>

      <SigilveinThemeSelect showPreview />

      <section className={cn(styles.panel, "rounded-sm p-4")}>
        <p className={styles.sectionLabel}>Available Rune Themes</p>
        <ul className="mt-2 space-y-2 text-sm">
          {visibleThemes.map((theme) => (
            <li key={theme.slug}>
              <span className="font-medium">{theme.displayName}</span>
              {" — "}
              Unlocked for all operatives.
            </li>
          ))}
        </ul>
        {lockedUnlockable.length ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Future themes may unlock through missions, quests, volunteer work, or leadership awards.
          </p>
        ) : null}
      </section>
    </div>
  );
}
