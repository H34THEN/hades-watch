"use client";

import { useMemo, useState } from "react";
import type { CirceColorPreset } from "@/generated/prisma/client";
import {
  deriveColorTraits,
  formatColorTraitDetail,
  formatColorTraitShort,
  hsvToHex,
  normalizeHexInput,
  rgbToHsv,
} from "@/lib/circe/color-traits";
import type { CirceColorTraits } from "@/lib/circe/types";
import styles from "@/components/circe/circe.module.css";

interface MoodColorFieldPickerProps {
  presets: CirceColorPreset[];
  recentColors?: string[];
  value?: string;
  traits?: CirceColorTraits | null;
  onChange: (hex: string, traits: CirceColorTraits | null) => void;
}

export function ColorTraitPreview({ hex, traits }: { hex?: string; traits?: CirceColorTraits | null }) {
  if (!hex || !traits) return null;
  return (
    <div className="space-y-1">
      <p className="font-mono text-sm text-primary">{formatColorTraitShort(traits)}</p>
      <p className="text-sm text-muted-foreground">
        {formatColorTraitDetail(traits)}. Only you decide what it means.
      </p>
    </div>
  );
}

function applyHsv(h: number, s: number, v: number, onChange: MoodColorFieldPickerProps["onChange"]) {
  const hex = hsvToHex(h, s, v);
  onChange(hex, deriveColorTraits(hex));
  return hex;
}

export function MoodColorFieldPicker({
  presets,
  recentColors = [],
  value,
  traits,
  onChange,
}: MoodColorFieldPickerProps) {
  const initialHex = value ?? "#7DF9FF";
  const initialRgb = normalizeHexInput(initialHex);
  const initialHsv = initialRgb
    ? (() => {
        const m = initialRgb.match(/^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/i);
        if (!m) return { h: 180, s: 0.8, v: 0.9 };
        return rgbToHsv(parseInt(m[1]!, 16), parseInt(m[2]!, 16), parseInt(m[3]!, 16));
      })()
    : { h: 180, s: 0.8, v: 0.9 };

  const [hue, setHue] = useState(initialHsv.h);
  const [saturation, setSaturation] = useState(initialHsv.s);
  const [brightness, setBrightness] = useState(initialHsv.v);
  const [hexInput, setHexInput] = useState(initialHex);

  const liveHex = useMemo(() => hsvToHex(hue, saturation, brightness), [hue, saturation, brightness]);
  const liveTraits = useMemo(() => deriveColorTraits(liveHex), [liveHex]);
  const displayHex = value ?? liveHex;
  const displayTraits = traits ?? liveTraits;

  function syncFromHsv(h: number, s: number, v: number) {
    const hex = applyHsv(h, s, v, onChange);
    setHexInput(hex);
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Choose the color of this signal. Only you decide what it means.
      </p>

      <div className={styles.colorPickerRow}>
        <div
          className={styles.colorOrbLarge}
          style={{ backgroundColor: displayHex }}
          aria-label={`Color preview ${displayHex}`}
        />
        <div className={styles.colorFieldPanel} style={{ background: `linear-gradient(${displayHex}, ${displayHex})` }}>
          <span className="sr-only">Live color preview panel</span>
        </div>
      </div>

      <ColorTraitPreview hex={displayHex} traits={displayTraits} />

      <div className="space-y-3">
        <label className="block text-sm">
          Hue
          <input
            type="range"
            min={0}
            max={360}
            value={Math.round(hue)}
            onChange={(e) => {
              const h = Number(e.target.value);
              setHue(h);
              syncFromHsv(h, saturation, brightness);
            }}
            className="mt-1 w-full min-h-[2.75rem] accent-[hsl(320,80%,55%)]"
          />
        </label>
        <label className="block text-sm">
          Saturation
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(saturation * 100)}
            onChange={(e) => {
              const s = Number(e.target.value) / 100;
              setSaturation(s);
              syncFromHsv(hue, s, brightness);
            }}
            className="mt-1 w-full min-h-[2.75rem] accent-[hsl(320,80%,55%)]"
          />
        </label>
        <label className="block text-sm">
          Brightness
          <input
            type="range"
            min={5}
            max={100}
            value={Math.round(brightness * 100)}
            onChange={(e) => {
              const v = Number(e.target.value) / 100;
              setBrightness(v);
              syncFromHsv(hue, saturation, v);
            }}
            className="mt-1 w-full min-h-[2.75rem] accent-[hsl(320,80%,55%)]"
          />
        </label>
      </div>

      <div>
        <label className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Hex</label>
        <input
          type="text"
          value={hexInput}
          onChange={(e) => {
            setHexInput(e.target.value);
            const normalized = normalizeHexInput(e.target.value);
            if (normalized) {
              onChange(normalized, deriveColorTraits(normalized));
              const rgb = normalized.match(/^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/i);
              if (rgb) {
                const hsv = rgbToHsv(parseInt(rgb[1]!, 16), parseInt(rgb[2]!, 16), parseInt(rgb[3]!, 16));
                setHue(hsv.h);
                setSaturation(hsv.s);
                setBrightness(hsv.v);
              }
            }
          }}
          className="mt-1 w-full border border-border bg-background/60 px-3 py-2.5 font-mono text-sm"
          spellCheck={false}
          aria-label="Hex color value"
        />
        <input
          type="color"
          value={displayHex}
          onChange={(e) => {
            const hex = e.target.value.toUpperCase();
            setHexInput(hex);
            onChange(hex, deriveColorTraits(hex));
            const rgb = hex.match(/^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/i);
            if (rgb) {
              const hsv = rgbToHsv(parseInt(rgb[1]!, 16), parseInt(rgb[2]!, 16), parseInt(rgb[3]!, 16));
              setHue(hsv.h);
              setSaturation(hsv.s);
              setBrightness(hsv.v);
            }
          }}
          className="mt-2 h-12 w-full cursor-pointer border border-border bg-transparent"
          aria-label="Native color picker fallback"
        />
      </div>

      {recentColors.length > 0 ? (
        <div>
          <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
            Recent signal colors
          </p>
          <p className="mb-2 text-xs text-muted-foreground">Only you decide what they mean.</p>
          <div className={styles.chipGrid}>
            {recentColors.map((hex) => (
              <button
                key={hex}
                type="button"
                className={styles.recentColorChip}
                style={{ backgroundColor: hex }}
                title={hex}
                aria-label={`Recent color ${hex}`}
                onClick={() => {
                  setHexInput(hex);
                  onChange(hex, deriveColorTraits(hex));
                }}
              />
            ))}
          </div>
        </div>
      ) : null}

      <div>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
          Presets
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
