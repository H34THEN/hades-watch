"use client";

import { useState } from "react";
import Link from "next/link";
import { SigilveinCastVisualSettingsRow } from "@/components/arcane-tools/sigilvein/SigilveinCastVisualSettingsRow";
import { SigilveinThemePicker } from "@/components/arcane-tools/sigilvein/SigilveinThemePicker";
import styles from "@/components/arcane-tools/oracle.module.css";
import {
  loadSigilveinSettings,
  saveSigilveinSettings,
} from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinUserSettings } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export function SigilveinDailyGlyphSettings() {
  const [settings, setSettings] = useState<SigilveinUserSettings>(() => loadSigilveinSettings());

  function handlePatch(patch: Partial<SigilveinUserSettings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSigilveinSettings(next);
  }

  return (
    <details className={cn(styles.panel, "rounded-sm p-4")}>
      <summary className="cursor-pointer font-mono text-sm uppercase tracking-widest text-primary">
        Glyph Settings
      </summary>
      <div className="mt-4 space-y-4">
        <p className="text-xs text-muted-foreground">
          Daily Glyph settings are shared with the full SIGILVEIN reader and casting surface.
        </p>

        <div>
          <p className={styles.sectionLabel}>Rune image theme</p>
          <div className="mt-2">
            <SigilveinThemePicker />
          </div>
        </div>

        <SigilveinCastVisualSettingsRow settings={settings} onChange={handlePatch} />

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.scatterAnimation}
            onChange={(e) => handlePatch({ scatterAnimation: e.target.checked })}
          />
          Scatter cast animation
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.forceGlyphFallback}
            onChange={(e) => handlePatch({ forceGlyphFallback: e.target.checked })}
          />
          Force Unicode glyph fallback
        </label>

        <p className="text-sm">
          <Link href="/arcane-tools/sigilvein/settings" className="text-primary hover:underline">
            Open full SIGILVEIN settings
          </Link>
        </p>
      </div>
    </details>
  );
}
