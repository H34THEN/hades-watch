"use client";

import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { SigilveinThemeSelect } from "@/components/arcane-tools/sigilvein/SigilveinThemeSelect";
import { SIGILVEIN_BUILTIN_BACKGROUNDS } from "@/lib/arcane-tools/sigilvein/backgrounds";
import { getSigilveinBackgroundAssets } from "@/lib/arcane-tools/sigilvein/background-assets";
import { runeCastSizeLabel, saveSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinRuneCastSize, SigilveinUserSettings } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

const RUNE_SIZE_OPTIONS: SigilveinRuneCastSize[] = ["small", "medium", "large", "max"];

export function SigilveinCastVisualSettingsRow({
  settings,
  onChange,
  compact = false,
}: {
  settings: SigilveinUserSettings;
  onChange: (patch: Partial<SigilveinUserSettings>) => void;
  compact?: boolean;
}) {
  const assetBackgrounds = getSigilveinBackgroundAssets();

  function patch(next: Partial<SigilveinUserSettings>) {
    const merged = { ...settings, ...next };
    onChange(next);
    saveSigilveinSettings(merged);
  }

  if (compact) {
    return (
      <div className={sigilStyles.castInlineSettings} aria-label="Cast display options">
        <label className={sigilStyles.castMiniField}>
          <span className="sr-only">Casting background</span>
          <select
            value={settings.castingBackgroundSlug}
            onChange={(e) =>
              patch({
                castingBackgroundSlug: e.target.value,
                customBackgroundDataUrl: e.target.value.startsWith("custom")
                  ? settings.customBackgroundDataUrl
                  : "",
              })
            }
            className={sigilStyles.castMiniSelect}
            title="Casting background"
          >
            <optgroup label="Built-in">
              {SIGILVEIN_BUILTIN_BACKGROUNDS.map((bg) => (
                <option key={bg.slug} value={bg.slug}>
                  {bg.name}
                </option>
              ))}
            </optgroup>
            {assetBackgrounds.length ? (
              <optgroup label="Assets">
                {assetBackgrounds.map((bg) => (
                  <option key={bg.slug} value={bg.slug}>
                    {bg.displayName}
                  </option>
                ))}
              </optgroup>
            ) : null}
            <optgroup label="Custom">
              <option value="custom-url">Custom URL</option>
              <option value="custom-upload">Local upload</option>
            </optgroup>
          </select>
        </label>

        <label className={sigilStyles.castMiniField}>
          <span className="sr-only">Rune size</span>
          <select
            value={settings.runeCastSize}
            onChange={(e) => patch({ runeCastSize: e.target.value as SigilveinRuneCastSize })}
            className={sigilStyles.castMiniSelect}
            title="Rune size"
          >
            {RUNE_SIZE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {runeCastSizeLabel(s)}
              </option>
            ))}
          </select>
        </label>

        <label className={sigilStyles.castMiniCheck} title="Dim background overlay">
          <input
            type="checkbox"
            checked={settings.dimBackground}
            onChange={(e) => patch({ dimBackground: e.target.checked })}
          />
          Dim
        </label>

        <SigilveinThemeSelect compact />
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className="block text-sm">
        Casting Background
        <select
          value={settings.castingBackgroundSlug}
          onChange={(e) =>
            patch({
              castingBackgroundSlug: e.target.value,
              customBackgroundDataUrl: e.target.value.startsWith("custom")
                ? settings.customBackgroundDataUrl
                : "",
            })
          }
          className={cn(styles.input, "mt-1 block w-full")}
        >
          <optgroup label="Built-in">
            {SIGILVEIN_BUILTIN_BACKGROUNDS.map((bg) => (
              <option key={bg.slug} value={bg.slug}>
                {bg.name}
              </option>
            ))}
          </optgroup>
          {assetBackgrounds.length ? (
            <optgroup label="Image assets">
              {assetBackgrounds.map((bg) => (
                <option key={bg.slug} value={bg.slug}>
                  {bg.displayName}
                </option>
              ))}
            </optgroup>
          ) : null}
          <optgroup label="Custom">
            <option value="custom-url">Custom URL</option>
            <option value="custom-upload">Local upload</option>
          </optgroup>
        </select>
      </label>

      <label className="block text-sm">
        Rune Size
        <select
          value={settings.runeCastSize}
          onChange={(e) => patch({ runeCastSize: e.target.value as SigilveinRuneCastSize })}
          className={cn(styles.input, "mt-1 block w-full")}
        >
          {RUNE_SIZE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {runeCastSizeLabel(s)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-end gap-2 pb-1 text-sm">
        <input
          type="checkbox"
          checked={settings.dimBackground}
          onChange={(e) => patch({ dimBackground: e.target.checked })}
        />
        Dim background overlay
      </label>
    </div>
  );
}
