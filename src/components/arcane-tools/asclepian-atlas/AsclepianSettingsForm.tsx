"use client";

import { useState, useTransition } from "react";
import type { AsclepianAtlasSettings } from "@/lib/arcane-tools/asclepian-atlas/types";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import {
  deleteAllAsclepianAtlasDataAction,
  updateAsclepianAtlasSettingsAction,
} from "@/lib/actions/asclepian-atlas";

export function AsclepianSettingsForm({ initial }: { initial: AsclepianAtlasSettings }) {
  const [settings, setSettings] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await updateAsclepianAtlasSettingsAction(settings);
      if (!result.ok) setError(result.error);
      else setMessage("Settings saved.");
    });
  }

  function deleteAll() {
    if (!confirm("Soft-delete all Atlas entries? This cannot be undone from the UI.")) return;
    startTransition(async () => {
      const result = await deleteAllAsclepianAtlasDataAction();
      if (!result.ok) setError(result.error);
      else setMessage("All Atlas data marked deleted.");
    });
  }

  return (
    <div className="space-y-4">
      {[
        { key: "lowStimulation" as const, label: "Low stimulation mode" },
        { key: "highContrast" as const, label: "High contrast body map" },
        { key: "sensitiveTagsEnabled" as const, label: "Enable sensitive context tags" },
        { key: "circeEchoEnabled" as const, label: "Enable future CIRCE Echo (opt-in scaffold)" },
        { key: "exportExpandedMarkers" as const, label: "Export expanded marker details" },
      ].map(({ key, label }) => (
        <label key={key} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings[key]}
            onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.checked }))}
          />
          {label}
        </label>
      ))}

      <label className="block">
        <span className={styles.formLabel}>Marker style</span>
        <select
          className={styles.select}
          value={settings.markerShapeMode}
          onChange={(e) =>
            setSettings((s) => ({
              ...s,
              markerShapeMode: e.target.value as AsclepianAtlasSettings["markerShapeMode"],
            }))
          }
        >
          <option value="color_and_shape">Color and shape</option>
          <option value="shape_first">Shape first</option>
          <option value="plain">Plain</option>
        </select>
      </label>

      <CommandButton onClick={save} disabled={isPending}>
        Save settings
      </CommandButton>

      <hr className="border-border/50" />

      <p className="text-xs text-muted-foreground">
        Delete all Atlas data removes your private entries from active view. Admin backups may still exist per site policy.
      </p>
      <CommandButton variant="outline" size="sm" onClick={deleteAll} disabled={isPending}>
        Delete all Atlas data
      </CommandButton>

      {message ? <SystemAlert title="Saved" message={message} variant="success" /> : null}
      {error ? <SystemAlert title="Error" message={error} variant="error" /> : null}
    </div>
  );
}
