"use client";

import { useState } from "react";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import styles from "@/components/arcane-tools/oracle.module.css";
import { SIGILVEIN_RUNES } from "@/lib/arcane-tools/sigilvein/runes";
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
  const [picks, setPicks] = useState<ManualPick[]>(() =>
    spread.positions.map(() => ({ runeSlug: "", orientation: "upright" as SigilveinRuneOrientation })),
  );

  function update(next: ManualPick[]) {
    setPicks(next);
    onChange(next);
  }

  return (
    <div className="space-y-4 mt-4">
      {spread.positions.map((pos, idx) => (
        <div key={pos.id} className="border border-border p-3">
          <p className={styles.readingPosition}>{pos.label}</p>
          <p className="text-xs text-muted-foreground mb-2">{pos.meaning}</p>
          <div className={styles.deckGrid}>
            {SIGILVEIN_RUNES.map((rune) => {
              const selected = picks[idx]?.runeSlug === rune.slug;
              const usedElsewhere = picks.some((p, i) => i !== idx && p.runeSlug === rune.slug);
              return (
                <button
                  key={rune.slug}
                  type="button"
                  disabled={usedElsewhere}
                  className={cn(
                    styles.panel,
                    "p-2 text-center",
                    selected && styles.panelAccent,
                    usedElsewhere && "opacity-40",
                  )}
                  onClick={() => {
                    const next = [...picks];
                    next[idx] = { ...next[idx]!, runeSlug: rune.slug };
                    update(next);
                  }}
                >
                  <SigilveinRuneIcon
                    runeSlug={rune.slug}
                    glyph={rune.unicodeGlyph}
                    runeName={rune.runeName}
                    size={48}
                  />
                  <span className="block text-xs mt-1">{rune.runeName}</span>
                </button>
              );
            })}
          </div>
          <div className={cn(styles.chipGrid, "mt-2")}>
            {(["upright", "shadow"] as const).map((o) => (
              <button
                key={o}
                type="button"
                className={cn(styles.chip, picks[idx]?.orientation === o && styles.chipSelected)}
                onClick={() => {
                  const next = [...picks];
                  next[idx] = { ...next[idx]!, orientation: o };
                  update(next);
                }}
              >
                {o === "upright" ? "Clear Signal" : "Shadow Signal"}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
