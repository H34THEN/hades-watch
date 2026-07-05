"use client";

import { useMemo, useState } from "react";
import type { CirceEntry } from "@/generated/prisma/client";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { filterSignalCards } from "@/lib/circe/cards";
import { CirceSignalCard } from "@/components/circe/CirceSignalCard";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

export function CardsClient({
  entries,
  display,
  filterOptions,
}: {
  entries: CirceEntry[];
  display: ResolvedCirceDisplay;
  filterOptions: {
    emotionL1Families: string[];
    bodyAreas: string[];
    colorFamilies: string[];
  };
}) {
  const [emotionL1, setEmotionL1] = useState<string | undefined>();
  const [strongOnly, setStrongOnly] = useState(false);
  const [size, setSize] = useState<"compact" | "standard" | "large">("standard");

  const filtered = useMemo(
    () =>
      filterSignalCards(entries, {
        emotionL1,
        intensityMin: strongOnly ? 8 : undefined,
      }),
    [entries, emotionL1, strongOnly],
  );

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">
        Your saved entries as private CIRCE signal cards. Nothing here is public.
      </p>

      <div className={styles.filterSection}>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Size</p>
        <div className={styles.chipGrid}>
          {(["compact", "standard", "large"] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={cn(styles.chip, size === s && styles.chipSelected)}
              onClick={() => setSize(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {filterOptions.emotionL1Families.length > 0 ? (
        <div className={styles.filterSection}>
          <p className="mb-2 text-xs text-muted-foreground">L1 family</p>
          <div className={styles.chipGrid}>
            <button type="button" className={cn(styles.chip, !emotionL1 && styles.chipSelected)} onClick={() => setEmotionL1(undefined)}>
              All
            </button>
            {filterOptions.emotionL1Families.map((f) => (
              <button
                key={f}
                type="button"
                className={cn(styles.chip, emotionL1 === f && styles.chipSelected)}
                onClick={() => setEmotionL1(emotionL1 === f ? undefined : f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className={styles.chipGrid}>
        <button
          type="button"
          className={cn(styles.chip, strongOnly && styles.chipSelected)}
          onClick={() => setStrongOnly((s) => !s)}
        >
          Strong (8+)
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Quiet records are allowed.</p>
      ) : (
        <div className={styles.cardDeckGrid}>
          {filtered.map((e) => (
            <CirceSignalCard key={e.id} entry={e} display={display} size={size} />
          ))}
        </div>
      )}
    </div>
  );
}
