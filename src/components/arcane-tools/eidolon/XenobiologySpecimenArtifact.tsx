"use client";

import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import type { XenobiologyGenerationArtifact } from "@/lib/xenobiology/intelligence/artifact";
import { XENOBIOLOGY_HANDOFF_STORAGE_KEY } from "@/lib/xenobiology/intelligence/artifact";
import styles from "@/components/arcane-tools/eidolon/eidolon.module.css";

type Props = {
  artifact: XenobiologyGenerationArtifact;
  onAskWhy: () => void;
  onReroll: () => void;
  onSave: () => void;
  saving?: boolean;
};

export function XenobiologySpecimenArtifact({ artifact, onAskWhy, onReroll, onSave, saving }: Props) {
  const openInEngine = () => {
    sessionStorage.setItem(XENOBIOLOGY_HANDOFF_STORAGE_KEY, JSON.stringify(artifact.result.recipe));
    window.open("/xenobiology/generate?handoff=1", "_blank", "noopener,noreferrer");
  };

  return (
    <article className={styles.artifactCard} aria-label="Specimen signal">
      <header className={styles.artifactHeader}>
        <p className={styles.eyebrow}>Specimen Signal</p>
        <h3 className={styles.artifactTitle}>{artifact.workingDesignation}</h3>
        <p className="text-xs text-muted-foreground">
          WORKING DESIGNATION · {artifact.entityType.toUpperCase()} · seed {artifact.seed.slice(0, 12)}…
        </p>
      </header>

      <dl className={styles.artifactGrid}>
        <div>
          <dt>Target</dt>
          <dd>{artifact.target}</dd>
        </div>
        <div>
          <dt>Recipe hash</dt>
          <dd className="font-mono text-[10px]">{artifact.recipeHash.slice(0, 16)}…</dd>
        </div>
        <div>
          <dt>Plausibility</dt>
          <dd>
            G{artifact.plausibilitySummary.grounded} P{artifact.plausibilitySummary.plausible} S
            {artifact.plausibilitySummary.speculative} E{artifact.plausibilitySummary.exotic} C
            {artifact.plausibilitySummary.conflict}
          </dd>
        </div>
      </dl>

      <ul className="mt-2 space-y-1 text-xs">
        {artifact.majorTraits.map((trait) => (
          <li key={trait}>{trait}</li>
        ))}
      </ul>

      <div className={`${styles.toolbar} mt-3 flex-wrap`}>
        <CommandButton onClick={openInEngine}>Open in Synthesis Engine</CommandButton>
        <CommandButton onClick={onSave} disabled={saving}>
          Save to Field Record
        </CommandButton>
        <CommandButton onClick={onAskWhy}>Ask Why</CommandButton>
        <CommandButton onClick={onReroll}>Reroll</CommandButton>
      </div>

      <p className="mt-2 text-[10px] text-muted-foreground">
        Canonical identity, discovery, publication, and naming remain separate workflows.{" "}
        <Link href="/xenobiology/my-records">My Field Records</Link> · <Link href="/compendium">Compendium</Link>
      </p>
    </article>
  );
}
