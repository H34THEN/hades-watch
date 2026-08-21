"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  generateSynthesisAction,
  importRecipeHandoffAction,
  rerollSynthesisDomainAction,
  saveGeneratedFieldRecordAction,
} from "@/lib/actions/xenobiology-generation";
import type { GenerationResultV1 } from "@/lib/xenobiology/generation/types";
import { GENERATION_TARGETS, SCIENCE_MODES } from "@/lib/xenobiology/generation/constants";
import { XENOBIOLOGY_HANDOFF_STORAGE_KEY } from "@/lib/xenobiology/intelligence/artifact";

const QUICK_TARGETS = ["fauna", "flora", "biome", "planet", "ecosystem", "clade", "biosphere"] as const;

export function XenobiologySynthesisWorkbench() {
  const [scienceMode, setScienceMode] = useState("speculative");
  const [seed, setSeed] = useState("");
  const [target, setTarget] = useState<string>("fauna");
  const [constraints, setConstraints] = useState<Record<string, string>>({});
  const [locks, setLocks] = useState<string[]>([]);
  const [result, setResult] = useState<GenerationResultV1 | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [recipeImport, setRecipeImport] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const raw = sessionStorage.getItem(XENOBIOLOGY_HANDOFF_STORAGE_KEY);
        if (!raw) return;
        sessionStorage.removeItem(XENOBIOLOGY_HANDOFF_STORAGE_KEY);
        const response = await importRecipeHandoffAction(raw);
        if (!response.ok) {
          setMessage(response.error);
          return;
        }
        const loaded = response.data;
        if (!loaded) return;
        setResult(loaded);
        setSeed(loaded.provenance.seed);
        setScienceMode(loaded.provenance.scienceMode);
        setTarget(loaded.provenance.target);
        setMessage("Loaded recipe from EID0LON handoff.");
      } catch {
        setMessage("EID0LON handoff recipe could not be loaded.");
      }
    })();
  }, []);

  const runGenerate = useCallback(
    async (overrideTarget?: string) => {
      setBusy(true);
      setMessage(null);
      const response = await generateSynthesisAction({
        seed: seed || undefined,
        scienceMode,
        target: overrideTarget ?? target,
        constraints,
        locks,
      });
      setBusy(false);
      if (!response.ok) {
        setMessage(response.error);
        return;
      }
      setResult(response.data ?? null);
      if (response.data?.provenance.seed) setSeed(response.data.provenance.seed);
    },
    [constraints, locks, scienceMode, seed, target],
  );

  const handleRerollDomain = async (domain: string) => {
    if (!result) return;
    setBusy(true);
    const response = await rerollSynthesisDomainAction(JSON.stringify(result.recipe), domain);
    setBusy(false);
    if (!response.ok) {
      setMessage(response.error);
      return;
    }
    setResult(response.data ?? null);
  };

  const toggleLock = (key: string) => {
    setLocks((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const handleSave = async () => {
    if (!result) return;
    setBusy(true);
    const response = await saveGeneratedFieldRecordAction({ resultJson: JSON.stringify(result) });
    setBusy(false);
    if (!response.ok) {
      setMessage(response.error);
      return;
    }
    setMessage(`Saved private field record.`);
    if (response.data?.recordId) {
      window.location.href = `/xenobiology/record/${response.data.recordId}`;
    }
  };

  const handleImportRecipe = async () => {
    try {
      const recipe = JSON.parse(recipeImport);
      setSeed(recipe.seed ?? "");
      setScienceMode(recipe.scienceMode ?? "speculative");
      setTarget(recipe.target ?? "fauna");
      setLocks(recipe.locks ?? []);
      setConstraints(recipe.constraints ?? {});
      await runGenerate(recipe.target);
    } catch {
      setMessage("Could not import recipe JSON.");
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Prefer describing a specimen in natural language?{" "}
        <Link href="/arcane-tools/eidolon?agent=underwatch.xenobiologist.v2">Consult EID0LON</Link> — the
        Xenobiologist translates concepts into deterministic recipes. This engine remains fully usable without AI.
      </p>
      <section className={styles.panel} aria-labelledby="quick-forge-heading">
        <h2 id="quick-forge-heading" className={styles.cardTitle}>
          Quick Forge
        </h2>
        <p className={styles.cardCopy}>One-click deterministic generation. A seed is assigned if none is supplied.</p>
        <div className={`${styles.grid} mt-4`}>
          {QUICK_TARGETS.map((t) => (
            <CommandButton key={t} disabled={busy} onClick={() => runGenerate(t)}>
              {t.toUpperCase()}
            </CommandButton>
          ))}
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="field-lab-heading">
        <h2 id="field-lab-heading" className={styles.cardTitle}>
          Field Lab
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm">
            Science mode
            <select
              className="rounded border border-border bg-background px-2 py-1.5"
              value={scienceMode}
              onChange={(e) => setScienceMode(e.target.value)}
            >
              {SCIENCE_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Target
            <select
              className="rounded border border-border bg-background px-2 py-1.5"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            >
              {GENERATION_TARGETS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Trophic role constraint
            <input
              className="rounded border border-border bg-background px-2 py-1.5"
              placeholder="e.g. trophic_grazer"
              value={constraints.trophicRole ?? ""}
              onChange={(e) => setConstraints({ ...constraints, trophicRole: e.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Locomotion constraint
            <input
              className="rounded border border-border bg-background px-2 py-1.5"
              placeholder="e.g. locomotion_swimming"
              value={constraints.locomotion ?? ""}
              onChange={(e) => setConstraints({ ...constraints, locomotion: e.target.value })}
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {["bodyPlan", "trophicRole", "locomotion", "atmosphere", "biomeArchetype"].map((key) => (
            <label key={key} className="flex items-center gap-2 text-xs uppercase tracking-wide">
              <input type="checkbox" checked={locks.includes(key)} onChange={() => toggleLock(key)} />
              Lock {key}
            </label>
          ))}
        </div>
        <div className={styles.ctaRow}>
          <CommandButton disabled={busy} onClick={() => runGenerate()}>
            Generate
          </CommandButton>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="seed-console-heading">
        <h2 id="seed-console-heading" className={styles.cardTitle}>
          Seed Console
        </h2>
        <p className={styles.cardCopy}>Same generator version + same recipe = same structured generation result.</p>
        <label className="mt-3 flex flex-col gap-1 text-sm">
          Seed
          <input
            className="rounded border border-border bg-background px-2 py-1.5 font-mono text-xs"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
          />
        </label>
        {result ? (
          <div className="mt-3 space-y-2 font-mono text-xs">
            <p>Recipe hash: {result.recipeHash}</p>
            <textarea
              readOnly
              className="min-h-24 w-full rounded border border-border bg-background p-2 font-mono text-xs"
              value={JSON.stringify(result.recipe, null, 2)}
            />
          </div>
        ) : null}
        <label className="mt-3 flex flex-col gap-1 text-sm">
          Import recipe JSON
          <textarea
            className="min-h-20 w-full rounded border border-border bg-background p-2 font-mono text-xs"
            value={recipeImport}
            onChange={(e) => setRecipeImport(e.target.value)}
          />
        </label>
        <div className={styles.ctaRow}>
          <CommandButton disabled={busy || !recipeImport.trim()} onClick={handleImportRecipe}>
            Import & Regenerate
          </CommandButton>
        </div>
      </section>

      {message ? (
        <p className="text-sm text-amber-400" role="status">
          {message}
        </p>
      ) : null}

      {result ? (
        <>
          <section className={styles.panel} aria-labelledby="dossier-heading">
            <h2 id="dossier-heading" className={styles.cardTitle}>
              Generated Dossier
            </h2>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Working designation: {result.provenance.workingDesignation}
            </p>
            <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded border border-border bg-background/50 p-3 text-xs">
              {JSON.stringify(result.dossier, null, 2)}
            </pre>
            <div className={styles.ctaRow}>
              <CommandButton disabled={busy} onClick={() => handleRerollDomain("sensory")}>
                Reroll sensory
              </CommandButton>
              <CommandButton disabled={busy} onClick={() => handleRerollDomain("locomotion")}>
                Reroll locomotion
              </CommandButton>
              <CommandButton disabled={busy} onClick={handleSave}>
                Save to Field Record
              </CommandButton>
            </div>
          </section>

          <section className={styles.panel}>
            <h2 className={styles.cardTitle}>Plausibility Ledger</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {result.plausibility.entries.map((entry) => (
                <li key={`${entry.trait}-${entry.classification}`}>
                  <strong>{entry.classification}</strong> — {entry.trait}: {entry.reason}
                </li>
              ))}
              {result.plausibility.warnings.map((w) => (
                <li key={w} className="text-amber-400">
                  Warning: {w}
                </li>
              ))}
            </ul>
          </section>

          {result.ecology ? (
            <section className={styles.panel}>
              <h2 className={styles.cardTitle}>Ecological Relationships</h2>
              <ul className="mt-2 space-y-1 text-sm font-mono">
                {result.ecology.edges.map((edge) => (
                  <li key={`${edge.from}-${edge.to}-${edge.interaction}`}>
                    {edge.from} → {edge.to} ({edge.interaction})
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className={styles.panel}>
            <h2 className={styles.cardTitle}>Visualization Packet</h2>
            <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap text-xs">
              {JSON.stringify(result.visualization, null, 2)}
            </pre>
          </section>
        </>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Generation does not seal identity, register discovery, publish, or assign canonical names.{" "}
        <Link href="/xenobiology/my-records" className="underline">
          My Field Records
        </Link>
      </p>
    </div>
  );
}
