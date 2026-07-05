"use client";

import { useMemo, useState } from "react";
import type { CirceColorPreset } from "@/generated/prisma/client";
import { deriveColorTraits, normalizeHexInput } from "@/lib/circe/color-traits";
import type { CirceColorTraits } from "@/lib/circe/types";
import styles from "@/components/circe/circe.module.css";

interface MoodColorFieldPickerProps {
  presets: CirceColorPreset[];
  value?: string;
  traits?: CirceColorTraits | null;
  onChange: (hex: string, traits: CirceColorTraits | null) => void;
}

export function ColorTraitPreview({ hex, traits }: { hex?: string; traits?: CirceColorTraits | null }) {
  if (!hex || !traits) return null;
  return (
    <p className="text-sm text-muted-foreground">
      This color is{" "}
      {traits.colorTemperature === "neutral" ? "neutral-toned" : traits.colorTemperature} and{" "}
      {traits.brightnessLabel}, {traits.saturationLabel} {traits.colorFamily}. Only you decide what it
      means.
    </p>
  );
}

export function MoodColorFieldPicker({ presets, value, traits, onChange }: MoodColorFieldPickerProps) {
  const [hexInput, setHexInput] = useState(value ?? "#7DF9FF");

  const liveTraits = useMemo(() => {
    const normalized = normalizeHexInput(hexInput);
    return normalized ? deriveColorTraits(normalized) : null;
  }, [hexInput]);

  const displayHex = value ?? normalizeHexInput(hexInput) ?? "#7DF9FF";
  const displayTraits = traits ?? liveTraits;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div
          className={styles.colorOrb}
          style={{ backgroundColor: displayHex }}
          aria-label={`Color preview ${displayHex}`}
        />
        <div className="flex-1 min-w-[12rem]">
          <label className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
            Hex
          </label>
          <input
            type="text"
            value={hexInput}
            onChange={(e) => {
              setHexInput(e.target.value);
              const normalized = normalizeHexInput(e.target.value);
              if (normalized) onChange(normalized, deriveColorTraits(normalized));
            }}
            className="mt-1 w-full border border-border bg-background/60 px-3 py-2 font-mono text-sm"
            spellCheck={false}
          />
          <input
            type="color"
            value={displayHex}
            onChange={(e) => {
              setHexInput(e.target.value.toUpperCase());
              onChange(e.target.value.toUpperCase(), deriveColorTraits(e.target.value));
            }}
            className="mt-2 h-10 w-full cursor-pointer border border-border bg-transparent"
            aria-label="Pick a mood color"
          />
        </div>
      </div>
      <ColorTraitPreview hex={displayHex} traits={displayTraits} />
      <div>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
          Presets — only you decide what they mean
        </p>
        <div className={styles.chipGrid}>
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              className={styles.chip}
              style={{ borderLeft: `4px solid ${p.hex}` }}
              onClick={() => {
                setHexInput(p.hex);
                onChange(p.hex, deriveColorTraits(p.hex));
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
