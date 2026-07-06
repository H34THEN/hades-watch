"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/arcane-tools/oracle.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { buildCirceEchoNote } from "@/lib/arcane-tools/sigilvein/circe-echo";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { createCirceQuickNote } from "@/lib/circe/actions";
import { cn } from "@/lib/utils";

export function SigilveinCirceJournalSavePanel({
  reading,
  journalNotes,
  disabled = false,
}: {
  reading: SigilveinReadingPayload;
  journalNotes?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const [colorHex, setColorHex] = useState("");
  const [moodTag, setMoodTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSaveToCirce() {
    if (
      !window.confirm(
        "Save a private CIRCE journal entry from this SIGILVEIN cast? CIRCE will not analyze or diagnose the reading — this is your reflection only.",
      )
    ) {
      return;
    }

    setSaving(true);
    setStatus(null);
    const note = buildCirceEchoNote(reading, journalNotes);
    const result = await createCirceQuickNote({
      note,
      colorHex: colorHex.trim() || undefined,
      emotionL1: moodTag.trim() || undefined,
    });
    setSaving(false);

    if (!result.ok) {
      setStatus(result.error);
      return;
    }

    setStatus("Saved to your private CIRCE journal.");
    if (result.data?.entryId) {
      router.push(`/arcane-tools/circe/reflection/${result.data.entryId}`);
    }
  }

  return (
    <details className={cn(styles.panel, "rounded-sm mt-4 p-4")}>
      <summary className="cursor-pointer font-mono text-sm uppercase tracking-widest text-primary">
        CIRCE Journal Link (optional)
      </summary>
      <div className="mt-4 space-y-4">
        <p className="text-xs text-muted-foreground">
          Optionally save a private journal copy alongside your SIGILVEIN cast. This does not analyze runes as
          emotions or merge your ledgers automatically.
        </p>

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            disabled={disabled || saving}
          />
          <span>I want to save a private CIRCE journal entry from this cast</span>
        </label>

        {enabled ? (
          <>
            <label className="block text-sm">
              Mood color (optional hex)
              <input
                type="text"
                value={colorHex}
                onChange={(e) => setColorHex(e.target.value)}
                placeholder="#553C9A"
                className={cn(styles.input, "mt-1 w-full max-w-xs")}
                disabled={saving}
              />
            </label>
            <label className="block text-sm">
              Mood tag (optional, your words)
              <input
                type="text"
                value={moodTag}
                onChange={(e) => setMoodTag(e.target.value)}
                placeholder="e.g. reflective, steady, unsettled"
                className={cn(styles.input, "mt-1 w-full")}
                disabled={saving}
              />
            </label>
            <CommandButton variant="secondary" onClick={handleSaveToCirce} disabled={disabled || saving}>
              {saving ? "Saving to CIRCE…" : "Save to CIRCE Journal"}
            </CommandButton>
          </>
        ) : null}

        {status ? <p className="text-sm text-primary">{status}</p> : null}
      </div>
    </details>
  );
}
