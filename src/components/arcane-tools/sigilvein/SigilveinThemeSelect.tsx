"use client";

import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import {
  getSelectableSigilveinThemes,
  isSigilveinThemeSelectable,
  SIGILVEIN_THEME_BY_SLUG,
} from "@/lib/arcane-tools/sigilvein/themes";
import { cn } from "@/lib/utils";

export function SigilveinThemeSelect({
  compact = false,
  showPreview = false,
  className,
}: {
  compact?: boolean;
  showPreview?: boolean;
  className?: string;
}) {
  const { themeSlug, unlockedKeys, themeFallbackMessage, setRuneTheme } = useSigilveinTheme();
  const themes = getSelectableSigilveinThemes(unlockedKeys);
  const activeTheme = SIGILVEIN_THEME_BY_SLUG[themeSlug];
  const previewRune = activeTheme ? SIGILVEIN_RUNE_BY_SLUG[activeTheme.previewRuneSlug] : null;

  function handleChange(slug: string) {
    const theme = SIGILVEIN_THEME_BY_SLUG[slug];
    if (!theme || !isSigilveinThemeSelectable(theme, unlockedKeys)) return;
    setRuneTheme(slug);
  }

  return (
    <div className={cn(compact ? sigilStyles.themeSelectCompact : "space-y-2", className)}>
      <label className={compact ? sigilStyles.castMiniField : "block text-sm"}>
        {!compact ? <span className={styles.sectionLabel}>Rune Theme</span> : null}
        <select
          value={themeSlug}
          onChange={(e) => handleChange(e.target.value)}
          className={compact ? sigilStyles.castMiniSelect : cn(styles.input, "mt-1 block w-full")}
          aria-label="Rune theme"
          title="Rune theme"
        >
          {themes.map((theme) => (
            <option key={theme.slug} value={theme.slug}>
              {theme.displayName}
            </option>
          ))}
        </select>
      </label>

      {themeFallbackMessage ? (
        <p className="text-xs text-amber-600/90">{themeFallbackMessage}</p>
      ) : null}

      {showPreview && previewRune && activeTheme ? (
        <div className="flex items-center gap-3 mt-2">
          <SigilveinRuneIcon
            runeSlug={previewRune.slug}
            glyph={previewRune.unicodeGlyph}
            runeName={previewRune.runeName}
            variant="grid"
            themeSlug={themeSlug}
          />
          <div className="min-w-0">
            <p className="text-sm font-medium">{activeTheme.displayName}</p>
            <p className="text-xs text-muted-foreground">{activeTheme.description}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Unlocked · All operatives
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
