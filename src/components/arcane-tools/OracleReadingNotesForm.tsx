"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { updateOracleReadingNotes } from "@/lib/arcane-tools/0rvcl3-actions";
import styles from "@/components/arcane-tools/oracle.module.css";

export function OracleReadingNotesForm({
  readingId,
  initialNotes,
}: {
  readingId: string;
  initialNotes?: string | null;
}) {
  const router = useRouter();
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    setStatus("Saving…");
    const result = await updateOracleReadingNotes(readingId, notes);
    setSaving(false);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    setStatus("Saved.");
    router.refresh();
  }

  return (
    <div className={`${styles.panel} rounded-sm p-4`}>
      <p className={styles.sectionLabel}>Private note</p>
      <p className="mt-1 text-xs text-muted-foreground">Saved readings are private to you.</p>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={4}
        className={`${styles.textarea} mt-3 w-full`}
        placeholder="Journal what resonates…"
      />
      <div className="mt-3">
        <CommandButton onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save note"}
        </CommandButton>
      </div>
      {status ? <p className="mt-2 text-sm text-primary">{status}</p> : null}
    </div>
  );
}
