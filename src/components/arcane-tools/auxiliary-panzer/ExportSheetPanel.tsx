"use client";

import { useState, useTransition } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { exportAuxiliaryPanzerCharacterAction } from "@/lib/actions/auxiliary-panzer";
import type { AuxiliaryPanzerExportOptions } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { cn } from "@/lib/utils";

export function ExportSheetPanel({ characterId }: { characterId: string }) {
  const [format, setFormat] = useState<"json" | "markdown">("markdown");
  const [options, setOptions] = useState<AuxiliaryPanzerExportOptions>({
    includePlayTrackers: true,
    includePrivateNotes: false,
    includeAvatarMetadata: false,
    includeSessionNotes: false,
  });
  const [content, setContent] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleExport() {
    setError(null);
    startTransition(async () => {
      const result = await exportAuxiliaryPanzerCharacterAction(characterId, format, options);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setContent(result.data!.content);
      setFilename(result.data!.filename);
    });
  }

  function download() {
    if (!content || !filename) return;
    const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function toggleOption(key: keyof AuxiliaryPanzerExportOptions) {
    setOptions((o) => ({ ...o, [key]: !o[key] }));
  }

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Export Dossier v2</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Download your character sheet with optional trackers, notes, and avatar metadata.
      </p>

      <div className={`${styles.chipGrid} mt-4`}>
        <button
          type="button"
          className={cn(styles.chip, format === "markdown" && styles.chipSelected)}
          onClick={() => setFormat("markdown")}
        >
          Markdown
        </button>
        <button
          type="button"
          className={cn(styles.chip, format === "json" && styles.chipSelected)}
          onClick={() => setFormat("json")}
        >
          JSON
        </button>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={options.includePlayTrackers ?? true}
            onChange={() => toggleOption("includePlayTrackers")}
          />
          Include play trackers (HP state, spell slots, feature uses)
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={options.includePrivateNotes ?? false}
            onChange={() => toggleOption("includePrivateNotes")}
          />
          Include private notes
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={options.includeSessionNotes ?? false}
            onChange={() => toggleOption("includeSessionNotes")}
          />
          Include session log
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={options.includeAvatarMetadata ?? false}
            onChange={() => toggleOption("includeAvatarMetadata")}
          />
          Include avatar metadata
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={styles.chip} onClick={handleExport} disabled={pending}>
          {pending ? "Exporting…" : "Generate export"}
        </button>
        {content ? (
          <button type="button" className={styles.chip} onClick={download}>
            Download {filename}
          </button>
        ) : null}
      </div>

      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}

      {content ? (
        <pre className="mt-4 max-h-96 overflow-auto border border-border bg-background/60 p-3 text-xs whitespace-pre-wrap">
          {content.slice(0, 4000)}
          {content.length > 4000 ? "\n… (truncated preview)" : ""}
        </pre>
      ) : null}

      <p className="mt-4 text-xs text-muted-foreground">
        AUXILIARY PANZER does not provide official rulebook text. Custom entries are your responsibility.
      </p>
    </section>
  );
}
