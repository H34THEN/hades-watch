"use client";

import { cn } from "@/lib/utils";
import { DISPLAY_MODES, type CirceDisplayMode } from "@/lib/circe/display-settings";
import styles from "@/components/circe/circe.module.css";

export function CirceDisplayModeSwitcher({
  value,
  onChange,
  modes = DISPLAY_MODES.map((m) => m.id),
  compact = false,
}: {
  value: CirceDisplayMode;
  onChange: (mode: CirceDisplayMode) => void;
  modes?: CirceDisplayMode[];
  compact?: boolean;
}) {
  const options = DISPLAY_MODES.filter((m) => modes.includes(m.id));
  return (
    <div className={cn(styles.chipGrid, compact && "gap-1")} role="group" aria-label="Display mode">
      {options.map((m) => (
        <button
          key={m.id}
          type="button"
          className={cn(styles.chip, value === m.id && styles.chipSelected, compact && "text-xs")}
          onClick={() => onChange(m.id)}
          aria-pressed={value === m.id}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
