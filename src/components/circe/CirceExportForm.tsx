"use client";

import { useState } from "react";
import { exportCirceEntries } from "@/lib/circe/actions";
import { CIRCE_EXPORT_SCHEMA, CIRCE_EXPORT_VERSION } from "@/lib/circe/export";
import { CommandButton } from "@/components/terminal/CommandButton";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";

export function CirceExportForm() {
  const [status, setStatus] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeSettings, setIncludeSettings] = useState(true);

  async function handleExport() {
    setStatus("Exporting…");
    const result = await exportCirceEntries({
      includeDeleted,
      includeNotes,
      includeSettings,
    });
    if (!result.ok || !result.data) {
      setStatus(result.ok ? "Export failed" : result.error);
      return;
    }
    const blob = new Blob([result.data.json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `circe-export-v${CIRCE_EXPORT_VERSION}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Export ready");
  }

  return (
    <div className="space-y-4">
      {status ? <CirceStatusBanner message={status} variant={status === "Export ready" ? "ok" : "default"} /> : null}
      <p className="text-sm text-muted-foreground">
        Schema: {CIRCE_EXPORT_SCHEMA} v{CIRCE_EXPORT_VERSION}. Explicit export only — your data stays private until
        you choose.
      </p>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={includeNotes} onChange={() => setIncludeNotes((v) => !v)} />
        <span>
          Include private notes
          <span className="block text-xs text-muted-foreground">Notes and helpfulness notes stay in your export file.</span>
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={includeSettings} onChange={() => setIncludeSettings((v) => !v)} />
        <span>Include display and specter settings</span>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={includeDeleted} onChange={() => setIncludeDeleted((v) => !v)} />
        <span>
          Include deleted entries
          <span className="block text-xs text-muted-foreground">Off by default.</span>
        </span>
      </label>
      <CommandButton onClick={handleExport}>Download JSON export</CommandButton>
    </div>
  );
}
