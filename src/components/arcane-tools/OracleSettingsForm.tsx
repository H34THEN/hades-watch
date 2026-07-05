"use client";

import { useState } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import {
  DEFAULT_ORVCL3_SETTINGS,
  loadOrvcl3Settings,
  saveOrvcl3Settings,
} from "@/lib/arcane-tools/0rvcl3-settings";
import type { OracleReversalMode, OracleRenderMode } from "@/lib/arcane-tools/0rvcl3-types";
import { cn } from "@/lib/utils";

export function OracleSettingsForm() {
  const [settings, setSettings] = useState(loadOrvcl3Settings);
  const [status, setStatus] = useState<string | null>(null);

  function update<K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) {
    const next = { ...settings, [key]: value };
    setSettings(next);
    saveOrvcl3Settings(next);
    setStatus("Saved locally.");
  }

  function reset() {
    setSettings(DEFAULT_ORVCL3_SETTINGS);
    saveOrvcl3Settings(DEFAULT_ORVCL3_SETTINGS);
    setStatus("Reset to defaults.");
  }

  return (
    <div className="space-y-6">
      {status ? <p className="text-sm text-primary">{status}</p> : null}
      <p className="text-sm text-muted-foreground">Settings are stored in this browser only.</p>

      <Field label="Default reversal mode">
        <ChipRow
          options={[
            { id: "off", label: "No Reversals" },
            { id: "on", label: "Random Reversals" },
            { id: "optional", label: "Ask Each Reading" },
          ]}
          value={settings.reversalDefault}
          onChange={(v) => update("reversalDefault", v as OracleReversalMode)}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Random Reversals gives each card an independent upright/reversed orientation. No Reversals keeps all
          cards upright.
        </p>
      </Field>

      <Field label="Reading render mode">
        <ChipRow
          options={[
            { id: "terminal", label: "Terminal" },
            { id: "shrine", label: "Shrine" },
            { id: "dossier", label: "Dossier" },
            { id: "journal", label: "Journal" },
          ]}
          value={settings.renderMode}
          onChange={(v) => update("renderMode", v as OracleRenderMode)}
        />
      </Field>

      <Field label="Card animation">
        <ChipRow
          options={[
            { id: "off", label: "Off" },
            { id: "subtle", label: "Subtle" },
            { id: "standard", label: "Standard" },
          ]}
          value={settings.cardAnimation}
          onChange={(v) => update("cardAnimation", v as typeof settings.cardAnimation)}
        />
      </Field>

      <Field label="Safety reminder">
        <ChipRow
          options={[
            { id: "always", label: "Always" },
            { id: "compact", label: "Compact" },
          ]}
          value={settings.safetyReminder}
          onChange={(v) => update("safetyReminder", v as typeof settings.safetyReminder)}
        />
      </Field>

      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={settings.saveByDefault}
          onChange={() => update("saveByDefault", !settings.saveByDefault)}
        />
        Save readings by default (when logged in)
      </label>

      <button type="button" className={cn(styles.chip)} onClick={reset}>
        Reset settings
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className={styles.sectionLabel}>{label}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function ChipRow({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className={styles.chipGrid}>
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={cn(styles.chip, value === opt.id && styles.chipSelected)}
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
