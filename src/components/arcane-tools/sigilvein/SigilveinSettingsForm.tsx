"use client";

import { useState } from "react";
import { SigilveinBackgroundPicker } from "@/components/arcane-tools/sigilvein/SigilveinBackgroundPicker";
import { SigilveinThemePicker } from "@/components/arcane-tools/sigilvein/SigilveinThemePicker";
import styles from "@/components/arcane-tools/oracle.module.css";
import { SIGILVEIN_SPREADS } from "@/lib/arcane-tools/sigilvein/spreads";
import {
  DEFAULT_SIGILVEIN_SETTINGS,
  loadSigilveinSettings,
  runeCastSizeLabel,
  saveSigilveinSettings,
} from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinCastMode, SigilveinDisplayMode, SigilveinRuneCastSize, SigilveinShadowMode } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export function SigilveinSettingsForm() {
  const [settings, setSettings] = useState(loadSigilveinSettings);
  const [status, setStatus] = useState<string | null>(null);

  function update<K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) {
    const next = { ...settings, [key]: value };
    setSettings(next);
    saveSigilveinSettings(next);
    setStatus("Saved locally.");
  }

  function reset() {
    setSettings(DEFAULT_SIGILVEIN_SETTINGS);
    saveSigilveinSettings(DEFAULT_SIGILVEIN_SETTINGS);
    setStatus("Reset to defaults.");
  }

  return (
    <div className="space-y-6">
      {status ? <p className="text-sm text-primary">{status}</p> : null}
      <p className="text-sm text-muted-foreground">Settings are stored in this browser only.</p>

      <Field label="Default casting pattern">
        <select
          value={settings.defaultSpreadSlug}
          onChange={(e) => update("defaultSpreadSlug", e.target.value)}
          className={styles.input}
        >
          {SIGILVEIN_SPREADS.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.title}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Default cast mode">
        <ChipRow
          options={[
            { id: "random", label: "Random Cast" },
            { id: "manual", label: "Manual Cast" },
            { id: "daily_seeded", label: "Daily Seeded" },
          ]}
          value={settings.defaultCastMode}
          onChange={(v) => update("defaultCastMode", v as SigilveinCastMode)}
        />
      </Field>

      <Field label="Default shadow density">
        <ChipRow
          options={[
            { id: "off", label: "Off" },
            { id: "gentle", label: "Gentle" },
            { id: "standard", label: "Standard" },
            { id: "deep-shadow", label: "Deep Shadow" },
          ]}
          value={settings.defaultShadowMode}
          onChange={(v) => update("defaultShadowMode", v as SigilveinShadowMode)}
        />
      </Field>

      <Field label="Default display mode">
        <ChipRow
          options={[
            { id: "terminal", label: "Terminal" },
            { id: "shrine", label: "Shrine" },
            { id: "dossier", label: "Dossier" },
            { id: "plain", label: "Plain Language" },
          ]}
          value={settings.defaultDisplayMode}
          onChange={(v) => update("defaultDisplayMode", v as SigilveinDisplayMode)}
        />
      </Field>

      <Field label="Show cultural notes">
        <ChipRow
          options={[
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          value={settings.showCulturalNotes ? "yes" : "no"}
          onChange={(v) => update("showCulturalNotes", v === "yes")}
        />
      </Field>

      <Field label="Show transliteration hints">
        <ChipRow
          options={[
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          value={settings.showTransliteration ? "yes" : "no"}
          onChange={(v) => update("showTransliteration", v === "yes")}
        />
      </Field>

      <Field label="Plain language mode">
        <ChipRow
          options={[
            { id: "yes", label: "On" },
            { id: "no", label: "Off" },
          ]}
          value={settings.plainLanguageMode ? "yes" : "no"}
          onChange={(v) => update("plainLanguageMode", v === "yes")}
        />
      </Field>

      <Field label="Rune image theme">
        <SigilveinThemePicker />
      </Field>

      <Field label="Casting surface background">
        <SigilveinBackgroundPicker
          settings={{
            castingBackgroundSlug: settings.castingBackgroundSlug,
            customBackgroundUrl: settings.customBackgroundUrl,
            customBackgroundDataUrl: settings.customBackgroundDataUrl,
            dimBackground: settings.dimBackground,
          }}
          onChange={(patch) => {
            const next = { ...settings, ...patch };
            setSettings(next);
            saveSigilveinSettings(next);
            setStatus("Saved locally.");
          }}
        />
      </Field>

      <Field label="Rune Size">
        <select
          value={settings.runeCastSize}
          onChange={(e) => update("runeCastSize", e.target.value as SigilveinRuneCastSize)}
          className={styles.input}
        >
          {(["small", "medium", "large", "max"] as const).map((s) => (
            <option key={s} value={s}>
              {runeCastSizeLabel(s)}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-muted-foreground">
          Adjust how large the cast stones appear on the casting surface.
        </p>
      </Field>

      <Field label="Scatter cast animation">
        <ChipRow
          options={[
            { id: "yes", label: "On" },
            { id: "no", label: "Off" },
          ]}
          value={settings.scatterAnimation ? "yes" : "no"}
          onChange={(v) => update("scatterAnimation", v === "yes")}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          When on, the cast visual step shows scattered stones until you press Organize. Off skips the
          scatter surface and goes straight to the readable result.
        </p>
      </Field>

      <Field label="Force Unicode glyph fallback">
        <ChipRow
          options={[
            { id: "yes", label: "On" },
            { id: "no", label: "Off" },
          ]}
          value={settings.forceGlyphFallback ? "yes" : "no"}
          onChange={(v) => update("forceGlyphFallback", v === "yes")}
        />
      </Field>

      <Field label="Animation preference">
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

      <Field label="Safety reminders">
        <ChipRow
          options={[
            { id: "always", label: "Always" },
            { id: "compact", label: "Compact" },
          ]}
          value={settings.safetyReminders}
          onChange={(v) => update("safetyReminders", v as typeof settings.safetyReminders)}
        />
      </Field>

      <Field label="Default daily spread">
        <ChipRow
          options={[
            { id: "single-glyph", label: "Single Glyph" },
            { id: "underworld-thread", label: "Underworld Thread" },
          ]}
          value={settings.defaultDailySpreadSlug}
          onChange={(v) => update("defaultDailySpreadSlug", v as typeof settings.defaultDailySpreadSlug)}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Daily Glyph is stable per user and local date — a design feature for return-use reflection, not
          prophecy.
        </p>
      </Field>

      <Field label="Default ledger view">
        <ChipRow
          options={[
            { id: "list", label: "List" },
            { id: "grid", label: "Grid" },
            { id: "compact", label: "Compact" },
          ]}
          value={settings.defaultLedgerView}
          onChange={(v) => update("defaultLedgerView", v as typeof settings.defaultLedgerView)}
        />
      </Field>

      <Field label="Show Today&apos;s Glyph on Arcane Tools dashboard">
        <ChipRow
          options={[
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          value={settings.showDailyGlyphOnDashboard ? "yes" : "no"}
          onChange={(v) => update("showDailyGlyphOnDashboard", v === "yes")}
        />
      </Field>

      <Field label="Enable CIRCE Journal Echo button">
        <ChipRow
          options={[
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          value={settings.enableCirceJournalEcho ? "yes" : "no"}
          onChange={(v) => update("enableCirceJournalEcho", v === "yes")}
        />
      </Field>

      <Field label="Replay scatter animation">
        <ChipRow
          options={[
            { id: "yes", label: "On" },
            { id: "no", label: "Off" },
          ]}
          value={settings.replayScatterAnimation ? "yes" : "no"}
          onChange={(v) => update("replayScatterAnimation", v === "yes")}
        />
      </Field>

      <Field label="Default export — include journal notes">
        <ChipRow
          options={[
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          value={settings.exportIncludeNotes ? "yes" : "no"}
          onChange={(v) => update("exportIncludeNotes", v === "yes")}
        />
      </Field>

      <Field label="Default export — include tags">
        <ChipRow
          options={[
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          value={settings.exportIncludeTags ? "yes" : "no"}
          onChange={(v) => update("exportIncludeTags", v === "yes")}
        />
      </Field>

      <Field label="Default export — include cultural notes">
        <ChipRow
          options={[
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          value={settings.exportIncludeCulturalNotes ? "yes" : "no"}
          onChange={(v) => update("exportIncludeCulturalNotes", v === "yes")}
        />
      </Field>

      <Field label="Default export — include image references">
        <ChipRow
          options={[
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          value={settings.exportIncludeImageReferences ? "yes" : "no"}
          onChange={(v) => update("exportIncludeImageReferences", v === "yes")}
        />
      </Field>

      <button type="button" className={styles.chip} onClick={reset}>
        Reset defaults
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
