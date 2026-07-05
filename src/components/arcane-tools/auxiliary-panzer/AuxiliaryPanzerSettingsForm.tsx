"use client";

import { useState } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { AP_SAFETY_COPY } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { cn } from "@/lib/utils";

export const AP_LOW_STIM_STORAGE_KEY = "auxiliary-panzer-low-stim-v1";

export function loadApLowStim(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(AP_LOW_STIM_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function saveApLowStim(value: boolean) {
  try {
    localStorage.setItem(AP_LOW_STIM_STORAGE_KEY, value ? "true" : "false");
  } catch {
    /* ignore */
  }
}

export function AuxiliaryPanzerSettingsForm() {
  const [lowStim, setLowStim] = useState(() => loadApLowStim());
  const [status, setStatus] = useState<string | null>(null);

  function toggleLowStim() {
    const next = !lowStim;
    setLowStim(next);
    saveApLowStim(next);
    setStatus(next ? "Low-stimulation mode enabled." : "Low-stimulation mode disabled.");
  }

  return (
    <div className="space-y-6">
      {status ? <p className="text-sm text-primary">{status}</p> : null}
      <p className="text-sm text-muted-foreground">Settings are stored in this browser only.</p>

      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={lowStim} onChange={toggleLowStim} />
        Low-stimulation mode (reduced motion and hover effects)
      </label>

      <button
        type="button"
        className={cn(styles.chip)}
        onClick={() => {
          setLowStim(false);
          saveApLowStim(false);
          setStatus("Reset to defaults.");
        }}
      >
        Reset settings
      </button>

      <aside className={`${styles.safetyNotice} ${styles.safetyCompact}`}>
        <p>{AP_SAFETY_COPY}</p>
      </aside>
    </div>
  );
}
