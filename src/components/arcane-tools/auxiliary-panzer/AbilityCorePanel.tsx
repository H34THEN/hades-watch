"use client";

import styles from "@/components/arcane-tools/oracle.module.css";
import {
  AP_ABILITY_KEYS,
  AP_ABILITY_LABELS,
  type AuxiliaryPanzerAbilityGenerationMethod,
  type AuxiliaryPanzerAbilityKey,
  type AuxiliaryPanzerCharacterDraft,
} from "@/lib/arcane-tools/auxiliary-panzer/types";
import {
  DEFAULT_POINT_BUY,
  STANDARD_ARRAY,
  formatModifier,
  getAbilityModifier,
  pointBuySpent,
  rollAbilitySet,
  autoAssignAbilitiesByClass,
} from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { AUXILIARY_PANZER_CLASSES } from "@/lib/arcane-tools/auxiliary-panzer/seed-data";
import { cn } from "@/lib/utils";

type Props = {
  draft: AuxiliaryPanzerCharacterDraft;
  onChange?: (patch: Partial<AuxiliaryPanzerCharacterDraft>) => void;
  readOnly?: boolean;
};

export function AbilityCorePanel({ draft, onChange, readOnly = false }: Props) {
  const scores = draft.abilityScores ?? {
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,
  };
  const method = draft.abilityGenerationMethod ?? "manual";
  const editable = !readOnly && onChange;

  function setScores(next: Record<AuxiliaryPanzerAbilityKey, number>) {
    onChange?.({ abilityScores: next });
  }

  function setMethod(next: AuxiliaryPanzerAbilityGenerationMethod) {
    onChange?.({ abilityGenerationMethod: next });
  }

  function applyStandardArray() {
    const keys = [...AP_ABILITY_KEYS];
    const values = [...STANDARD_ARRAY];
    const next = { ...scores };
    keys.forEach((k, i) => {
      next[k] = values[i] ?? 10;
    });
    setMethod("standard_array");
    setScores(next);
  }

  function applyPointBuyReset() {
    const next = { ...scores };
    for (const k of AP_ABILITY_KEYS) next[k] = DEFAULT_POINT_BUY.startingScore;
    setMethod("point_buy");
    setScores(next);
  }

  function applyRandomRolls() {
    const rolls = rollAbilitySet(6).map((r) => r.total);
    const cls = AUXILIARY_PANZER_CLASSES.find((c) => c.id === draft.classId);
    const priorities = cls?.primaryAbilitySuggestions ?? AP_ABILITY_KEYS.slice(0, 3);
    const next = autoAssignAbilitiesByClass(rolls, priorities, scores);
    setMethod("random_roll");
    setScores(next);
    onChange?.({
      abilityRollLogJson: {
        formula: "4d6 drop lowest × 6",
        results: rollAbilitySet(6).map((r, i) => ({
          abilityKey: AP_ABILITY_KEYS[i],
          dice: r.dice,
          dropped: r.dropped,
          total: r.total,
        })),
        createdAt: new Date().toISOString(),
      },
    });
  }

  function adjustScore(key: AuxiliaryPanzerAbilityKey, delta: number) {
    const next = { ...scores, [key]: Math.max(3, Math.min(20, scores[key] + delta)) };
    setScores(next);
  }

  const spent = pointBuySpent(scores);

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Ability Core</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Method: {method.replace(/_/g, " ")}
        {method === "point_buy" ? ` · ${spent}/${DEFAULT_POINT_BUY.pointsAvailable} points spent` : null}
      </p>

      {editable ? (
        <div className={`${styles.chipGrid} mt-4`}>
          <MethodChip label="Standard Array" active={method === "standard_array"} onClick={applyStandardArray} />
          <MethodChip label="Point Spread" active={method === "point_spread"} onClick={() => setMethod("point_spread")} />
          <MethodChip label="Point Buy" active={method === "point_buy"} onClick={applyPointBuyReset} />
          <MethodChip label="Random Roll" active={method === "random_roll"} onClick={applyRandomRolls} />
          <MethodChip label="Manual" active={method === "manual"} onClick={() => setMethod("manual")} />
        </div>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AP_ABILITY_KEYS.map((key) => {
          const score = scores[key];
          const mod = getAbilityModifier(score);
          return (
            <div key={key} className="border border-border p-3">
              <p className={styles.sectionLabel}>{AP_ABILITY_LABELS[key]}</p>
              <div className="mt-2 flex items-center gap-2">
                {editable ? (
                  <>
                    <button type="button" className={styles.chip} onClick={() => adjustScore(key, -1)} aria-label={`Decrease ${key}`}>
                      −
                    </button>
                    <input
                      type="number"
                      min={3}
                      max={20}
                      className={`${styles.input} max-w-[4rem] text-center`}
                      value={score}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v)) setScores({ ...scores, [key]: v });
                      }}
                    />
                    <button type="button" className={styles.chip} onClick={() => adjustScore(key, 1)} aria-label={`Increase ${key}`}>
                      +
                    </button>
                  </>
                ) : (
                  <span className="font-mono text-xl">{score}</span>
                )}
                <span className="font-mono text-sm text-primary">{formatModifier(mod)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function MethodChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className={cn(styles.chip, active && styles.chipSelected)} onClick={onClick}>
      {label}
    </button>
  );
}
