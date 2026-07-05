"use client";

import { useState } from "react";
import { updateCirceSettings } from "@/lib/circe/actions";
import type { CirceUserSettings } from "@/generated/prisma/client";
import {
  HUD_OUTLINE_OPTIONS,
  type CirceColorBeadShape,
  type CirceEntryCardStyle,
  type CirceHudDensity,
  type CirceHudGlow,
  type CirceHudOutlineStyle,
  type CirceStrandStyle,
} from "@/lib/circe/display-settings";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

function SelectRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="mb-4">
      <p className="mb-2 text-sm">{label}</p>
      <div className={styles.chipGrid}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={cn(styles.chip, value === o.id && styles.chipSelected)}
            onClick={() => onChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CirceDisplaySettingsForm({ settings }: { settings: CirceUserSettings }) {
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

      <SelectRow
        label="HUD outline style"
        value={(local.hudOutlineStyle as CirceHudOutlineStyle) ?? "oracle"}
        options={HUD_OUTLINE_OPTIONS}
        onChange={(v) => save({ hudOutlineStyle: v })}
      />

      <SelectRow
        label="HUD density"
        value={(local.hudDensity as CirceHudDensity) ?? "balanced"}
        options={[
          { id: "minimal", label: "Minimal" },
          { id: "balanced", label: "Balanced" },
          { id: "dense", label: "Dense" },
        ]}
        onChange={(v) => save({ hudDensity: v })}
      />

      <SelectRow
        label="Glow"
        value={(local.hudGlow as CirceHudGlow) ?? "standard"}
        options={[
          { id: "off", label: "Off" },
          { id: "soft", label: "Soft" },
          { id: "standard", label: "Standard" },
          { id: "high", label: "High" },
        ]}
        onChange={(v) => save({ hudGlow: v })}
      />

      <SelectRow
        label="Strand style"
        value={(local.strandStyle as CirceStrandStyle) ?? "beads"}
        options={[
          { id: "beads", label: "Beads" },
          { id: "thread", label: "Thread" },
          { id: "bars", label: "Bars" },
          { id: "blanket", label: "Blanket" },
          { id: "list", label: "List" },
        ]}
        onChange={(v) => save({ strandStyle: v })}
      />

      <SelectRow
        label="Color bead shape"
        value={(local.colorBeadShape as CirceColorBeadShape) ?? "circle"}
        options={[
          { id: "circle", label: "Circle" },
          { id: "hex", label: "Hex" },
          { id: "diamond", label: "Diamond" },
          { id: "square", label: "Square" },
          { id: "pill", label: "Pill" },
        ]}
        onChange={(v) => save({ colorBeadShape: v })}
      />

      <SelectRow
        label="Entry card style"
        value={(local.entryCardStyle as CirceEntryCardStyle) ?? "signal_card"}
        options={[
          { id: "signal_card", label: "Signal Card" },
          { id: "journal_page", label: "Journal Page" },
          { id: "hud_panel", label: "HUD Panel" },
          { id: "codex_card", label: "Codex Card" },
          { id: "minimal", label: "Minimal" },
        ]}
        onChange={(v) => save({ entryCardStyle: v })}
      />

      <p className="text-xs text-muted-foreground">
        Low-stimulation mode overrides glow and animated effects. Configure it in main settings.
      </p>
    </div>
  );
}
