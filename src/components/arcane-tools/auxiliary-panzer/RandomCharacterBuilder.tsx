"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { AbilityCorePanel } from "@/components/arcane-tools/auxiliary-panzer/AbilityCorePanel";
import { PersonaLogPanel } from "@/components/arcane-tools/auxiliary-panzer/PersonaLogPanel";
import { AvatarForgePanel } from "@/components/arcane-tools/auxiliary-panzer/AvatarForgePanel";
import {
  createAuxiliaryPanzerCharacterAction,
  randomizeAuxiliaryPanzerCharacterAction,
} from "@/lib/actions/auxiliary-panzer";
import type {
  AuxiliaryPanzerCharacterDraft,
  AuxiliaryPanzerRandomBuildMode,
} from "@/lib/arcane-tools/auxiliary-panzer/types";
import { cn } from "@/lib/utils";

const MODES: { id: AuxiliaryPanzerRandomBuildMode; label: string; desc: string }[] = [
  { id: "full", label: "Full Build", desc: "Species, class, background, abilities, and persona." },
  { id: "identity", label: "Identity", desc: "Name and persona prompts only." },
  { id: "mechanics", label: "Mechanics", desc: "Species, class, background, and abilities." },
  { id: "persona", label: "Persona", desc: "Personality prompts and backstory seeds." },
  { id: "hades_overlay", label: "Hades Overlay", desc: "Underwatch registry flavor on a random build." },
];

export function RandomCharacterBuilder() {
  const router = useRouter();
  const [mode, setMode] = useState<AuxiliaryPanzerRandomBuildMode>("full");
  const [preview, setPreview] = useState<AuxiliaryPanzerCharacterDraft | null>(null);
  const [rollLog, setRollLog] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleRandomize() {
    setError(null);
    startTransition(async () => {
      const result = await randomizeAuxiliaryPanzerCharacterAction({
        mode,
        levelRange: { min: 1, max: 5 },
        coherence: "balanced",
        includeHadesWatchOverlay: mode === "hades_overlay",
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPreview(result.data!.draft);
      setRollLog(result.data!.rollLog);
    });
  }

  function handleSave() {
    if (!preview) return;
    setError(null);
    startTransition(async () => {
      const result = await createAuxiliaryPanzerCharacterAction({
        ...preview,
        buildStatus: "draft",
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(`/arcane-tools/auxiliary-panzer/characters/${result.data!.characterId}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <section className={`${styles.panel} rounded-sm`}>
        <h2 className={styles.sectionLabel}>Random Build Mode</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Roll or select character elements, then edit every result before saving.
        </p>
        <div className={`${styles.chipGrid} mt-4`}>
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={cn(styles.chip, mode === m.id && styles.chipSelected, "text-left")}
              onClick={() => setMode(m.id)}
            >
              <span className="block font-medium">{m.label}</span>
              <span className="block text-xs text-muted-foreground">{m.desc}</span>
            </button>
          ))}
        </div>
        <button type="button" className={cn(styles.chip, styles.chipSelected, "mt-4")} onClick={handleRandomize} disabled={pending}>
          {pending ? "Rolling…" : "Generate preview"}
        </button>
      </section>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {preview ? (
        <>
          <section className={`${styles.panel} rounded-sm`}>
            <h2 className={styles.sectionLabel}>Preview</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <PreviewRow label="Name" value={preview.characterName ?? "—"} />
              <PreviewRow label="Level" value={String(preview.level ?? 1)} />
              <PreviewRow label="Species" value={preview.speciesName ?? "—"} />
              <PreviewRow label="Class" value={preview.className ?? "—"} />
              <PreviewRow label="Background" value={preview.backgroundName ?? "—"} />
            </dl>
            {rollLog ? (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-muted-foreground">Roll log</summary>
                <pre className="mt-2 max-h-48 overflow-auto text-xs">{JSON.stringify(rollLog, null, 2)}</pre>
              </details>
            ) : null}
          </section>

          <AbilityCorePanel draft={preview} onChange={(patch) => setPreview({ ...preview, ...patch })} />
          <PersonaLogPanel draft={preview} onChange={(patch) => setPreview({ ...preview, ...patch })} />
          <AvatarForgePanel draft={preview} onChange={(patch) => setPreview({ ...preview, ...patch })} />

          <div className="flex flex-wrap gap-2">
            <button type="button" className={cn(styles.chip, styles.chipSelected)} onClick={handleSave} disabled={pending}>
              {pending ? "Saving…" : "Save to dossier"}
            </button>
            <button type="button" className={styles.chip} onClick={handleRandomize} disabled={pending}>
              Re-roll
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2 border-b border-border/50 py-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}
