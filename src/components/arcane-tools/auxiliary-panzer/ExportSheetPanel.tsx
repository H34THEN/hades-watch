"use client";

import { useState, useTransition } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { exportAuxiliaryPanzerCharacterAction } from "@/lib/actions/auxiliary-panzer";
import { cn } from "@/lib/utils";

export function ExportSheetPanel({ characterId }: { characterId: string }) {
  const [format, setFormat] = useState<"json" | "markdown">("markdown");
  const [content, setContent] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleExport() {
    setError(null);
    startTransition(async () => {
      const result = await exportAuxiliaryPanzerCharacterAction(characterId, format);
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

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Export Dossier</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Download your character sheet as JSON or Markdown.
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
    </section>
  );
}
