"use client";

import { cn } from "@/lib/utils";
import styles from "@/components/circe/circe.module.css";
import {
  CIRCE_BODY_AREA_GROUPS,
  CIRCE_BODY_SENSATION_GROUPS,
  MAX_SECONDARY_BODY_AREAS,
  MAX_SECONDARY_BODY_SENSATIONS,
} from "@/lib/circe/body-groups";

interface GroupedChipSelectorProps {
  value?: string;
  onChange: (value: string) => void;
  secondary?: string[];
  onSecondaryChange?: (tags: string[]) => void;
  allowSecondary?: boolean;
}

export function GroupedBodyAreaSelector({
  value,
  onChange,
  secondary = [],
  onSecondaryChange,
  allowSecondary = true,
}: GroupedChipSelectorProps) {
  function toggleSecondary(area: string) {
    if (!onSecondaryChange || area === value) return;
    if (secondary.includes(area)) {
      onSecondaryChange(secondary.filter((a) => a !== area));
    } else if (secondary.length < MAX_SECONDARY_BODY_AREAS) {
      onSecondaryChange([...secondary, area]);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Start with the body. Where is the signal strongest? A rough answer is enough.
      </p>
      <input
        type="search"
        placeholder="Search body areas…"
        className="w-full border border-border bg-background/60 px-3 py-2.5 text-sm"
        onChange={(e) => {
          const q = e.target.value.toLowerCase();
          if (q.length < 2) return;
          for (const g of CIRCE_BODY_AREA_GROUPS) {
            const match = g.options.find((o) => o.toLowerCase().includes(q));
            if (match) {
              onChange(match);
              break;
            }
          }
        }}
      />
      {CIRCE_BODY_AREA_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
            {group.label}
          </p>
          {"hint" in group && group.hint ? (
            <p className="mb-2 text-xs text-muted-foreground">{group.hint}</p>
          ) : null}
          <div className={styles.chipGrid}>
            {group.options.map((opt) => (
              <button
                key={opt}
                type="button"
                className={cn(
                  styles.chip,
                  value === opt && styles.chipSelected,
                  secondary.includes(opt) && styles.chipSecondary,
                )}
                onClick={() => onChange(opt)}
                onContextMenu={(e) => {
                  if (!allowSecondary) return;
                  e.preventDefault();
                  toggleSecondary(opt);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
      {allowSecondary && onSecondaryChange ? (
        <p className="text-xs text-muted-foreground">
          Optional: long-press or right-click another zone for secondary signal (up to {MAX_SECONDARY_BODY_AREAS}).
          {secondary.length > 0 ? ` Selected: ${secondary.join(", ")}` : ""}
        </p>
      ) : null}
    </div>
  );
}

export function GroupedBodySensationSelector({
  value,
  onChange,
  secondary = [],
  onSecondaryChange,
  allowSecondary = true,
}: GroupedChipSelectorProps) {
  function toggleSecondary(s: string) {
    if (!onSecondaryChange || s === value) return;
    if (secondary.includes(s)) {
      onSecondaryChange(secondary.filter((x) => x !== s));
    } else if (secondary.length < MAX_SECONDARY_BODY_SENSATIONS) {
      onSecondaryChange([...secondary, s]);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        What kind of signal is it? No need to decide what it means yet.
      </p>
      {CIRCE_BODY_SENSATION_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
            {group.label}
          </p>
          <div className={styles.chipGrid}>
            {group.options.map((opt) => (
              <button
                key={opt}
                type="button"
                className={cn(
                  styles.chip,
                  value === opt && styles.chipSelected,
                  secondary.includes(opt) && styles.chipSecondary,
                )}
                onClick={() => onChange(opt)}
                onContextMenu={(e) => {
                  if (!allowSecondary) return;
                  e.preventDefault();
                  toggleSecondary(opt);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
      {allowSecondary && onSecondaryChange && secondary.length > 0 ? (
        <p className="text-xs text-muted-foreground">Secondary: {secondary.join(", ")}</p>
      ) : null}
    </div>
  );
}
