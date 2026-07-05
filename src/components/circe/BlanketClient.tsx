"use client";

import { useMemo, useState } from "react";
import type { CirceEntry } from "@/generated/prisma/client";
import { buildMoodBlanket } from "@/lib/circe/cards";
import type { CirceBlanketMode } from "@/lib/circe/display-settings";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { CirceMoodBlanket } from "@/components/circe/CirceMoodBlanket";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

const MODES: { id: CirceBlanketMode; label: string }[] = [
  { id: "entry_cells", label: "Entry Cells" },
  { id: "daily_first", label: "Daily First Color" },
  { id: "daily_last", label: "Daily Last Color" },
  { id: "daily_dominant_family", label: "Daily Dominant Family" },
  { id: "daily_strongest_intensity", label: "Daily Strongest Intensity" },
];

export function BlanketClient({
  entries,
  display,
}: {
  entries: CirceEntry[];
  display: ResolvedCirceDisplay;
}) {
  const [mode, setMode] = useState<CirceBlanketMode>("entry_cells");
  const cells = useMemo(() => buildMoodBlanket(entries, mode), [entries, mode]);

  return (
    <div>
      <div className={styles.chipGrid}>
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={cn(styles.chip, mode === m.id && styles.chipSelected)}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <CirceMoodBlanket cells={cells} display={display} />
    </div>
  );
}
