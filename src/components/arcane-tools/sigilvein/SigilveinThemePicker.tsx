"use client";

import { SigilveinThemeSelect } from "@/components/arcane-tools/sigilvein/SigilveinThemeSelect";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import styles from "@/components/arcane-tools/oracle.module.css";
import {
  getVisibleSigilveinThemes,
  isSigilveinThemeSelectable,
  SIGILVEIN_RUNE_THEMES,
} from "@/lib/arcane-tools/sigilvein/themes";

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

      <SigilveinThemeSelect showPreview />

      <section className={`${styles.panel} rounded-sm p-4`}>
        <p className={styles.sectionLabel}>Available Rune Themes</p>
        <ul className="mt-2 space-y-2 text-sm">
          {visibleThemes.map((theme) => (
            <li key={theme.slug}>
              <span className="font-medium">{theme.displayName}</span>
              {" — "}
              {theme.unlockedByDefault || theme.availability === "default" || theme.availability === "public"
                ? "Unlocked for all operatives."
                : isSigilveinThemeSelectable(theme, unlockedKeys)
                  ? "Unlocked."
                  : "Locked"}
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
