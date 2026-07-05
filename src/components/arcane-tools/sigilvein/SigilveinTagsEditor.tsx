"use client";

import { useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/arcane-tools/oracle.module.css";
import { updateSigilveinReadingTags } from "@/lib/actions/sigilvein";
import { SIGILVEIN_QUICK_TAGS, normalizeSigilveinTags } from "@/lib/arcane-tools/sigilvein/tags";
import { cn } from "@/lib/utils";

export function SigilveinTagsEditor({
  readingId,
  initialTags,
}: {
  readingId: string;
  initialTags: string[];
}) {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [custom, setCustom] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  function toggle(tag: string) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  function addCustom() {
    const n = custom.trim().toLowerCase();
    if (!n) return;
    setTags((prev) => normalizeSigilveinTags([...prev, n]));
    setCustom("");
  }

  async function handleSave() {
    setSaving(true);
    setStatus("Saving…");
    const result = await updateSigilveinReadingTags(readingId, tags);
    setSaving(false);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    setStatus("Saved.");
  }

  return (
    <div className={cn(styles.panel, "rounded-sm p-4")}>
      <p className={styles.sectionLabel}>Tags</p>
      <div className={cn(styles.chipGrid, "mt-2")}>
        {SIGILVEIN_QUICK_TAGS.map((t) => (
          <button
            key={t}
            type="button"
            className={cn(styles.chip, tags.includes(t) && styles.chipSelected)}
            onClick={() => toggle(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Custom tag"
          className={cn(styles.input, "flex-1")}
        />
        <CommandButton variant="secondary" onClick={addCustom}>
          Add
        </CommandButton>
      </div>
      {tags.length ? (
        <p className="mt-2 text-xs text-muted-foreground">Selected: {tags.join(", ")}</p>
      ) : null}
      <div className="mt-3">
        <CommandButton onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save tags"}
        </CommandButton>
      </div>
      {status ? <p className="mt-2 text-sm text-primary">{status}</p> : null}
    </div>
  );
}
