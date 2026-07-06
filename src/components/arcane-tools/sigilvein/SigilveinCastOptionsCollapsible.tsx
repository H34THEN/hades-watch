"use client";

import styles from "@/components/arcane-tools/oracle.module.css";
import type { SigilveinCastMode, SigilveinDisplayMode, SigilveinShadowMode } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

const CAST_OPTIONS: { id: SigilveinCastMode; label: string; hint: string }[] = [
  { id: "random", label: "Random Cast", hint: "Draw from the SIGILVEIN pouch without duplicates." },
  { id: "manual", label: "Manual Cast", hint: "Choose each glyph and orientation for physical casts." },
  { id: "daily_seeded", label: "Daily Seeded Cast", hint: "Same spread + date yields the same cast (design feature, not fate)." },
];

const SHADOW_OPTIONS: { id: SigilveinShadowMode; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "gentle", label: "Gentle" },
  { id: "standard", label: "Standard" },
  { id: "deep-shadow", label: "Deep Shadow" },
];

const DISPLAY_OPTIONS: { id: SigilveinDisplayMode; label: string }[] = [
  { id: "terminal", label: "Terminal" },
  { id: "shrine", label: "Shrine" },
  { id: "dossier", label: "Dossier" },
  { id: "plain", label: "Plain Language" },
];

const ANIMATION_OPTIONS = [
  { id: "off", label: "Off" },
  { id: "subtle", label: "Subtle" },
  { id: "standard", label: "Standard" },
] as const;

const SHADOW_HELP =
  "A shadow glyph is not a curse. It may reflect blockage, hidden process, inversion, delay, misuse, imbalance, or a quieter lesson beneath the clear signal.";

export function SigilveinCastOptionsCollapsible({
  castMode,
  shadowMode,
  displayMode,
  cardAnimation,
  onCastModeChange,
  onShadowModeChange,
  onDisplayModeChange,
  onCardAnimationChange,
}: {
  castMode: SigilveinCastMode;
  shadowMode: SigilveinShadowMode;
  displayMode: SigilveinDisplayMode;
  cardAnimation: "off" | "subtle" | "standard";
  onCastModeChange: (v: SigilveinCastMode) => void;
  onShadowModeChange: (v: SigilveinShadowMode) => void;
  onDisplayModeChange: (v: SigilveinDisplayMode) => void;
  onCardAnimationChange: (v: "off" | "subtle" | "standard") => void;
}) {
  return (
    <details className={cn(styles.panel, "rounded-sm mt-4 p-4")}>
      <summary className="cursor-pointer font-mono text-sm uppercase tracking-widest text-primary">
        Cast Settings
      </summary>
      <div className="mt-4 space-y-5">
        <div>
          <p className={styles.sectionLabel}>Cast mode</p>
          <div className={styles.chipGrid}>
            {CAST_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={cn(styles.chip, castMode === opt.id && styles.chipSelected)}
                onClick={() => onCastModeChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {CAST_OPTIONS.find((o) => o.id === castMode)?.hint}
          </p>
        </div>

        <div>
          <p className={styles.sectionLabel}>Shadow signals</p>
          <div className={styles.chipGrid}>
            {SHADOW_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={cn(styles.chip, shadowMode === opt.id && styles.chipSelected)}
                onClick={() => onShadowModeChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{SHADOW_HELP}</p>
        </div>

        <div>
          <p className={styles.sectionLabel}>Display mode</p>
          <div className={styles.chipGrid}>
            {DISPLAY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={cn(styles.chip, displayMode === opt.id && styles.chipSelected)}
                onClick={() => onDisplayModeChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className={styles.sectionLabel}>Animation</p>
          <div className={styles.chipGrid}>
            {ANIMATION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={cn(styles.chip, cardAnimation === opt.id && styles.chipSelected)}
                onClick={() => onCardAnimationChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}
