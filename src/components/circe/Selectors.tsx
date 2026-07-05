"use client";

import { cn } from "@/lib/utils";
import styles from "@/components/circe/circe.module.css";

interface ChipSelectorProps {
  options: readonly string[];
  value?: string;
  onChange: (value: string) => void;
  searchPlaceholder?: string;
}

export function ChipSelector({ options, value, onChange, searchPlaceholder }: ChipSelectorProps) {
  return (
    <div>
      {searchPlaceholder ? (
        <input
          type="search"
          placeholder={searchPlaceholder}
          className="mb-3 w-full border border-border bg-background/60 px-3 py-2 text-sm"
          onChange={(e) => {
            const q = e.target.value.toLowerCase();
            const match = options.find((o) => o.toLowerCase().includes(q));
            if (match && q.length > 2) onChange(match);
          }}
        />
      ) : null}
      <div className={styles.chipGrid}>
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className={cn(styles.chip, value === opt && styles.chipSelected)}
            onClick={() => onChange(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export function BodyAreaSelector(props: Omit<ChipSelectorProps, "searchPlaceholder">) {
  return <ChipSelector {...props} searchPlaceholder="Search body areas…" />;
}

export function BodySensationSelector(props: Omit<ChipSelectorProps, "searchPlaceholder">) {
  return <ChipSelector {...props} />;
}

export function EmotionToneSelector(props: Omit<ChipSelectorProps, "searchPlaceholder">) {
  return <ChipSelector {...props} searchPlaceholder="Search tones…" />;
}
