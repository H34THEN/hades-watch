"use client";

import { useState } from "react";
import { updateCirceSettings } from "@/lib/circe/actions";
import type { CirceUserSettings } from "@/generated/prisma/client";
import type {
  CirceSpecterAnimation,
  CirceSpecterDisplay,
  CirceSpecterFrequency,
  CirceSpecterStyle,
} from "@/lib/circe/display-settings";
import { CirceSpecterPanel } from "@/components/circe/CirceSpecterPanel";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

export function CirceSpecterSettingsForm({ settings }: { settings: CirceUserSettings }) {
  const [local, setLocal] = useState(settings);
  const [status, setStatus] = useState<string | null>(null);

  async function save(patch: Partial<CirceUserSettings>) {
    setLocal((s) => ({ ...s, ...patch }));
    setStatus("Saving…");
    const result = await updateCirceSettings(patch);
    setStatus(result.ok ? "Saved" : result.error);
  }

  return (
    <div>
      {status ? <CirceStatusBanner message={status} variant={status === "Saved" ? "ok" : "default"} /> : null}

      <label className="mb-4 flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={local.circeSpecterEnabled}
          onChange={() => save({ circeSpecterEnabled: !local.circeSpecterEnabled })}
        />
        Specter visible in CIRCE
      </label>

      <label className="mb-2 flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={local.circeSpecterHome}
          onChange={() => save({ circeSpecterHome: !local.circeSpecterHome })}
        />
        On CIRCE Home
      </label>
      <label className="mb-2 flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={local.circeSpecterReflection}
          onChange={() => save({ circeSpecterReflection: !local.circeSpecterReflection })}
        />
        During Reflection
      </label>
      <label className="mb-4 flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={local.circeSpecterRegulation}
          onChange={() => save({ circeSpecterRegulation: !local.circeSpecterRegulation })}
        />
        During Regulation
      </label>

      <p className="mb-2 text-sm">Specter tone</p>
      <div className={cn(styles.chipGrid, "mb-4")}>
        {(
          [
            ["quiet_oracle", "Quiet Oracle"],
            ["terminal_familiar", "Terminal Familiar"],
            ["soft_watcher", "Soft Watcher"],
            ["underworld_companion", "Underworld Companion"],
            ["minimal_text", "Minimal Text"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={cn(styles.chip, local.circeSpecterStyle === id && styles.chipSelected)}
            onClick={() => save({ circeSpecterStyle: id as CirceSpecterStyle })}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="mb-2 text-sm">Display style</p>
      <div className={cn(styles.chipGrid, "mb-4")}>
        {(
          [
            ["glyph", "Glyph"],
            ["icon", "Icon"],
            ["companion_card", "Companion Card"],
            ["text_only", "Text Only"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={cn(styles.chip, local.circeSpecterDisplay === id && styles.chipSelected)}
            onClick={() => save({ circeSpecterDisplay: id as CirceSpecterDisplay })}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="mb-2 text-sm">Animation</p>
      <div className={cn(styles.chipGrid, "mb-4")}>
        {(["off", "subtle", "standard"] as CirceSpecterAnimation[]).map((id) => (
          <button
            key={id}
            type="button"
            className={cn(styles.chip, local.circeSpecterAnimation === id && styles.chipSelected)}
            onClick={() => save({ circeSpecterAnimation: id })}
          >
            {id}
          </button>
        ))}
      </div>

      <p className="mb-2 text-sm">Support line frequency</p>
      <div className={cn(styles.chipGrid, "mb-6")}>
        {(["minimal", "balanced", "frequent"] as CirceSpecterFrequency[]).map((id) => (
          <button
            key={id}
            type="button"
            className={cn(styles.chip, local.circeSpecterFrequency === id && styles.chipSelected)}
            onClick={() => save({ circeSpecterFrequency: id })}
          >
            {id}
          </button>
        ))}
      </div>

      <p className="mb-2 text-sm">Preview</p>
      <CirceSpecterPanel settings={local} context="home" />
    </div>
  );
}
