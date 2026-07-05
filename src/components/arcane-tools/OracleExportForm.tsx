"use client";

import { useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { exportOracleReadings } from "@/lib/arcane-tools/0rvcl3-actions";
import styles from "@/components/arcane-tools/oracle.module.css";

export const ORACLE_EXPORT_SCHEMA = "hades-watch-oracle-readings";
export const ORACLE_EXPORT_VERSION = 1;

export function OracleExportForm() {
  const [status, setStatus] = useState<string | null>(null);

  async function handleExport() {
    setStatus("Exporting…");
    const result = await exportOracleReadings();
    if (!result.ok || !result.data) {
      setStatus(result.ok ? "Export failed" : result.error);
      return;
    }
    const blob = new Blob([result.data.json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `0rvcl3-readings-v${ORACLE_EXPORT_VERSION}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Export ready");
  }

  return (
    <div className={`${styles.panel} rounded-sm p-4`}>
      <p className={styles.sectionLabel}>Export Saved Readings</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Schema: {ORACLE_EXPORT_SCHEMA} v{ORACLE_EXPORT_VERSION}. Explicit export only — your readings stay
        private until you choose.
      </p>
      <CommandButton className="mt-4" onClick={handleExport}>
        Export Saved Readings
      </CommandButton>
      {status ? <p className="mt-2 text-sm text-primary">{status}</p> : null}
    </div>
  );
}
