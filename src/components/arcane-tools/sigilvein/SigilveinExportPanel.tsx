"use client";

import { useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/arcane-tools/oracle.module.css";
import { exportReadingMarkdown, type SigilveinExportOptions } from "@/lib/arcane-tools/sigilvein/export";
import { loadSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export function SigilveinExportPanel({
  reading,
  journalNotes,
  tags = [],
  onClose,
}: {
  reading: SigilveinReadingPayload;
  journalNotes?: string | null;
  tags?: string[];
  onClose?: () => void;
}) {
  const defaults = loadSigilveinSettings();
  const [opts, setOpts] = useState<SigilveinExportOptions>({
    includeJournalNotes: defaults.exportIncludeNotes,
    includeTags: defaults.exportIncludeTags,
    includeCulturalNotes: defaults.exportIncludeCulturalNotes,
    includeImageReferences: defaults.exportIncludeImageReferences,
  });
  const [status, setStatus] = useState<string | null>(null);

  const markdown = exportReadingMarkdown(reading, {
    ...opts,
    journalNotes,
    tags,
  });

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setStatus("Copied Markdown.");
    } catch {
      setStatus("Could not copy.");
    }
  }

  function handleDownload() {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sigilvein-${reading.spreadSlug}-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Download started.");
  }

  return (
    <div className={cn(styles.panel, "rounded-sm p-4 space-y-4")}>
      <p className={styles.sectionLabel}>Export Markdown</p>
      <div className="space-y-2 text-sm">
        {(
          [
            ["includeJournalNotes", "Include journal notes"],
            ["includeTags", "Include tags"],
            ["includeCulturalNotes", "Include cultural notes"],
            ["includeImageReferences", "Include image asset references"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(opts[key])}
              onChange={(e) => setOpts((o) => ({ ...o, [key]: e.target.checked }))}
            />
            {label}
          </label>
        ))}
      </div>
      <div className={styles.stepNav}>
        <CommandButton onClick={handleCopy}>Copy Markdown</CommandButton>
        <CommandButton variant="secondary" onClick={handleDownload}>
          Download Markdown
        </CommandButton>
        {onClose ? (
          <CommandButton variant="secondary" onClick={onClose}>
            Close
          </CommandButton>
        ) : null}
      </div>
      {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
    </div>
  );
}
