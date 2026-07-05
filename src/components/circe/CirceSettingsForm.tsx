"use client";

import { useState } from "react";
import { deleteAllCirceData, exportCirceEntries, updateCirceSettings } from "@/lib/circe/actions";
import type { CirceUserSettings } from "@/generated/prisma/client";
import { CommandButton } from "@/components/terminal/CommandButton";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";

export function CirceSettingsForm({ settings }: { settings: CirceUserSettings }) {
  const [status, setStatus] = useState<string | null>(null);
  const [local, setLocal] = useState(settings);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  async function saveToggle(field: keyof Pick<CirceUserSettings, "soundCuesEnabled" | "reducedMotion" | "lowStimulationMode">) {
    const next = !local[field];
    setLocal((s) => ({ ...s, [field]: next }));
    setStatus("Saving…");
    const result = await updateCirceSettings({ [field]: next });
    setStatus(result.ok ? "Saved" : result.error);
  }

  async function handleExport() {
    setStatus("Exporting…");
    const result = await exportCirceEntries();
    if (!result.ok || !result.data) {
      setStatus(result.ok ? "Export failed" : result.error);
      return;
    }
    const blob = new Blob([result.data.json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `circe-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Export ready");
  }

  async function handleDeleteAll() {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }
    setStatus("Deleting…");
    const result = await deleteAllCirceData();
    setStatus(result.ok ? "All CIRCE data deleted" : result.error);
  }

  return (
    <div className="space-y-4">
      {status ? <CirceStatusBanner message={status} variant={status.includes("deleted") ? "ok" : "default"} /> : null}
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={local.soundCuesEnabled} onChange={() => saveToggle("soundCuesEnabled")} />
        Sound cues (off by default)
      </label>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={local.reducedMotion} onChange={() => saveToggle("reducedMotion")} />
        Reduced motion
      </label>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={local.lowStimulationMode} onChange={() => saveToggle("lowStimulationMode")} />
        <span>
          Low-stimulation mode
          <span className="block text-xs text-muted-foreground">
            Softens the CIRCE interface for overload days.
          </span>
        </span>
      </label>
      <CommandButton variant="secondary" onClick={handleExport}>
        Export JSON
      </CommandButton>
      <CommandButton variant="secondary" onClick={handleDeleteAll}>
        {deleteConfirm ? "Confirm delete all CIRCE data" : "Delete all CIRCE data"}
      </CommandButton>
    </div>
  );
}
