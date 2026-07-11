"use client";

import type { AsclepianGlobalRatings } from "@/lib/arcane-tools/asclepian-atlas/types";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";

const SCALES: { key: keyof AsclepianGlobalRatings; label: string }[] = [
  { key: "overallPain", label: "Overall pain (0–10)" },
  { key: "overallEnergy", label: "Overall energy (0–10)" },
  { key: "overallMobility", label: "Overall mobility (0–10)" },
  { key: "overallStress", label: "Overall stress (0–10)" },
  { key: "overallSensoryLoad", label: "Overall sensory load (0–10)" },
  { key: "overallSleepQuality", label: "Overall sleep quality (0–10)" },
];

export function AsclepianGlobalRatings({
  ratings,
  onChange,
}: {
  ratings: AsclepianGlobalRatings;
  onChange: (next: AsclepianGlobalRatings) => void;
}) {
  return (
    <div className={styles.formSection}>
      <p className={styles.formLabel}>Global body-state ratings (optional)</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {SCALES.map(({ key, label }) => (
          <label key={key} className="block text-sm">
            <span className="text-xs text-muted-foreground">{label}</span>
            <input
              type="range"
              min={0}
              max={10}
              value={ratings[key] ?? 0}
              onChange={(e) => onChange({ ...ratings, [key]: Number(e.target.value) })}
              className="mt-1 w-full"
              aria-valuetext={`${ratings[key] ?? 0} out of 10`}
            />
            <span className="font-mono text-xs">{ratings[key] ?? 0}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function intensityLabel(n: number): string {
  if (n === 0) return "none";
  if (n <= 2) return "mild";
  if (n <= 4) return "noticeable";
  if (n <= 6) return "disruptive";
  if (n <= 8) return "severe";
  return "extreme";
}
