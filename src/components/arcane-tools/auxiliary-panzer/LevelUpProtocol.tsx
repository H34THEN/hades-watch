"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { levelUpAuxiliaryPanzerCharacterAction } from "@/lib/actions/auxiliary-panzer";
import { getProficiencyBonus } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { cn } from "@/lib/utils";

const STEPS = [
  "Review current level",
  "Choose new level",
  "Proficiency bonus",
  "HP increase",
  "Feature slot",
  "Spellcasting note",
  "ASI / feat note",
  "Advance notes",
  "Confirm",
] as const;

type Props = {
  characterId: string;
  initialDraft: AuxiliaryPanzerCharacterDraft;
};

export function LevelUpProtocol({ characterId, initialDraft }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [newLevel, setNewLevel] = useState((initialDraft.level ?? 1) + 1);
  const [hpIncrease, setHpIncrease] = useState("");
  const [featureNote, setFeatureNote] = useState("");
  const [spellcastingNote, setSpellcastingNote] = useState("");
  const [asiNote, setAsiNote] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const currentLevel = initialDraft.level ?? 1;
  const nextPb = getProficiencyBonus(newLevel);

  function submit() {
    setError(null);
    if (newLevel <= currentLevel) {
      setError("New level must be higher than current level.");
      return;
    }
    startTransition(async () => {
      const result = await levelUpAuxiliaryPanzerCharacterAction(characterId, {
        newLevel,
        hpIncrease: hpIncrease ? parseInt(hpIncrease, 10) : undefined,
        featureNote: featureNote || undefined,
        spellcastingNote: spellcastingNote || undefined,
        asiNote: asiNote || undefined,
        notes: notes || undefined,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(`/arcane-tools/auxiliary-panzer/characters/${characterId}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <nav className={`${styles.chipGrid}`} aria-label="Level-up steps">
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            className={cn(styles.chip, step === i && styles.chipSelected)}
            onClick={() => setStep(i)}
          >
            {i + 1}. {label.split(" ")[0]}
          </button>
        ))}
      </nav>

      <section className={`${styles.panel} rounded-sm`}>
        {step === 0 ? (
          <>
            <h2 className={styles.sectionLabel}>Current Level Review</h2>
            <p className="mt-3 font-mono text-2xl">Level {currentLevel}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {initialDraft.characterName} · {initialDraft.className ?? "No class"}
            </p>
            <p className="mt-2 text-sm">Proficiency bonus: +{initialDraft.proficiencyBonus ?? 2}</p>
            <p className="mt-2 text-sm">Max HP: {initialDraft.maxHitPoints ?? "—"}</p>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <h2 className={styles.sectionLabel}>Choose New Level</h2>
            <input
              type="number"
              min={currentLevel + 1}
              max={20}
              className={`${styles.input} mt-3 w-24`}
              value={newLevel}
              onChange={(e) => setNewLevel(parseInt(e.target.value, 10) || currentLevel + 1)}
              aria-label="New level"
            />
          </>
        ) : null}

        {step === 2 ? (
          <>
            <h2 className={styles.sectionLabel}>Proficiency Bonus</h2>
            <p className="mt-3 font-mono text-xl">+{nextPb}</p>
            <p className="mt-2 text-sm text-muted-foreground">Updated automatically when you save.</p>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <h2 className={styles.sectionLabel}>HP Increase Helper</h2>
            <input
              type="number"
              className={`${styles.input} mt-3 w-24`}
              placeholder="e.g. 7"
              value={hpIncrease}
              onChange={(e) => setHpIncrease(e.target.value)}
              aria-label="HP increase"
            />
            <p className="mt-2 text-xs text-muted-foreground">Fictional tabletop tracking only.</p>
          </>
        ) : null}

        {step === 4 ? (
          <>
            <h2 className={styles.sectionLabel}>Level Feature Slot</h2>
            <textarea
              className={`${styles.input} mt-3 min-h-[5rem] w-full`}
              placeholder="Describe new class feature in your own words…"
              value={featureNote}
              onChange={(e) => setFeatureNote(e.target.value)}
            />
          </>
        ) : null}

        {step === 5 ? (
          <>
            <h2 className={styles.sectionLabel}>Spellcasting Update</h2>
            <textarea
              className={`${styles.input} mt-3 min-h-[5rem] w-full`}
              placeholder="New spells, slots, or pact notes…"
              value={spellcastingNote}
              onChange={(e) => setSpellcastingNote(e.target.value)}
            />
          </>
        ) : null}

        {step === 6 ? (
          <>
            <h2 className={styles.sectionLabel}>Ability Score Improvement / Feat Note</h2>
            <textarea
              className={`${styles.input} mt-3 min-h-[5rem] w-full`}
              placeholder="ASI, feat, or custom advancement note…"
              value={asiNote}
              onChange={(e) => setAsiNote(e.target.value)}
            />
          </>
        ) : null}

        {step === 7 ? (
          <>
            <h2 className={styles.sectionLabel}>Advance Notes</h2>
            <textarea
              className={`${styles.input} mt-3 min-h-[5rem] w-full`}
              placeholder="Session notes about this level-up…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </>
        ) : null}

        {step === 8 ? (
          <>
            <h2 className={styles.sectionLabel}>Review Changes</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>Level {currentLevel} → {newLevel}</li>
              <li>Proficiency: +{nextPb}</li>
              {hpIncrease ? <li>HP increase: +{hpIncrease}</li> : null}
              {featureNote ? <li>Feature: {featureNote}</li> : null}
              {spellcastingNote ? <li>Spellcasting: {spellcastingNote}</li> : null}
              {asiNote ? <li>ASI/Feat: {asiNote}</li> : null}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              Custom entries are saved to your dossier. Only add content you have permission to use.
            </p>
          </>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          {step > 0 ? (
            <button type="button" className={styles.chip} onClick={() => setStep(step - 1)}>
              Back
            </button>
          ) : null}
          {step < STEPS.length - 1 ? (
            <button type="button" className={styles.chip} onClick={() => setStep(step + 1)}>
              Next
            </button>
          ) : (
            <button type="button" className={styles.chip} onClick={submit} disabled={pending}>
              {pending ? "Saving…" : "Save advancement"}
            </button>
          )}
          <Link href={`/arcane-tools/auxiliary-panzer/characters/${characterId}`} className={styles.chip}>
            Cancel
          </Link>
        </div>

        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </section>

      {(initialDraft.levelHistoryJson ?? []).length > 0 ? (
        <section className={`${styles.panel} rounded-sm`}>
          <h2 className={styles.sectionLabel}>Level History</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(initialDraft.levelHistoryJson ?? []).map((entry, i) => (
              <li key={`${entry.changedAt}-${i}`} className="border border-border p-2">
                Lv {entry.fromLevel} → {entry.toLevel} · {new Date(entry.changedAt).toLocaleDateString()}
                {entry.notes ? <p className="mt-1 text-muted-foreground">{entry.notes}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
