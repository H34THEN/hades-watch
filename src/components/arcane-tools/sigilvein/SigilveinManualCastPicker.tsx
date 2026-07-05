"use client";

import { useState } from "react";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import styles from "@/components/arcane-tools/oracle.module.css";
import { SIGILVEIN_RUNES } from "@/lib/arcane-tools/sigilvein/runes";
import { SIGILVEIN_AETTS } from "@/lib/arcane-tools/sigilvein/runes";
import { loadSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinRuneOrientation, SigilveinSpread } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export type ManualPick = { runeSlug: string; orientation: SigilveinRuneOrientation };

export function SigilveinManualCastPicker({
  spread,
  onChange,
}: {
  spread: SigilveinSpread;
  onChange: (picks: ManualPick[]) => void;
}) {
  const settings = loadSigilveinSettings();
  const [picks, setPicks] = useState<ManualPick[]>(() =>
    spread.positions.map(() => ({ runeSlug: "", orientation: "upright" as SigilveinRuneOrientation })),
  );
  const [activePosition, setActivePosition] = useState(0);

  function update(next: ManualPick[]) {
    setPicks(next);
    onChange(next);
  }

  const activePos = spread.positions[activePosition];

  return (
    <div className="space-y-4 mt-4">
      <div className={styles.chipGrid}>
        {spread.positions.map((pos, idx) => (
          <button
            key={pos.id}
            type="button"
            className={cn(styles.chip, activePosition === idx && styles.chipSelected)}
            onClick={() => setActivePosition(idx)}
          >
            {pos.label}
            {picks[idx]?.runeSlug ? " ✓" : ""}
          </button>
        ))}
      </div>

      {activePos ? (
        <div className="border border-border p-3">
          <p className={styles.readingPosition}>{activePos.label}</p>
          <p className="text-xs text-muted-foreground mb-3">{activePos.meaning}</p>
          <div className={styles.deckGrid}>
            {SIGILVEIN_RUNES.map((rune) => {
              const selected = picks[activePosition]?.runeSlug === rune.slug;
              const usedElsewhere = picks.some(
                (p, i) => i !== activePosition && p.runeSlug === rune.slug,
              );
              const aettLabel =
                SIGILVEIN_AETTS.find((a) => a.slug === rune.aett)?.label ?? rune.aett;
              return (
                <button
                  key={rune.slug}
                  type="button"
                  disabled={usedElsewhere}
                  aria-pressed={selected}
                  aria-label={`${rune.runeName}, ${rune.hadesWatchTitle}`}
                  className={cn(
                    styles.panel,
                    "p-2 text-center",
                    selected && styles.panelAccent,
                    usedElsewhere && "opacity-40",
                  )}
                  onClick={() => {
                    const next = [...picks];
                    next[activePosition] = { ...next[activePosition]!, runeSlug: rune.slug };
                    update(next);
                  }}
                >
                  <SigilveinRuneIcon
                    runeSlug={rune.slug}
                    glyph={rune.unicodeGlyph}
                    runeName={rune.runeName}
                    variant="grid"
                    forceFallback={settings.forceGlyphFallback}
                  />
                  <span className="block text-xs mt-1 font-medium">{rune.runeName}</span>
                  <span className="block text-[0.65rem] text-muted-foreground line-clamp-2">
                    {rune.hadesWatchTitle}
                  </span>
                  <span className={cn(styles.previewChip, "mt-1 inline-block")}>{aettLabel}</span>
                </button>
              );
            })}
          </div>
          <div className={cn(styles.chipGrid, "mt-3")}>
            {(["upright", "shadow"] as const).map((o) => (
              <button
                key={o}
                type="button"
                className={cn(
                  styles.chip,
                  picks[activePosition]?.orientation === o && styles.chipSelected,
                )}
                onClick={() => {
                  const next = [...picks];
                  next[activePosition] = { ...next[activePosition]!, orientation: o };
                  update(next);
                }}
              >
                {o === "upright" ? "Clear Signal" : "Shadow Signal"}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
