"use client";

import styles from "@/components/arcane-tools/oracle.module.css";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { defaultAbilityScores } from "@/lib/arcane-tools/auxiliary-panzer/draft-defaults";
import { AUXILIARY_PANZER_SKILLS } from "@/lib/arcane-tools/auxiliary-panzer/seed-data";
import {
  calculateSkillTotal,
  formatModifier,
} from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { cn } from "@/lib/utils";

type Props = {
  draft: AuxiliaryPanzerCharacterDraft;
  onChange?: (patch: Partial<AuxiliaryPanzerCharacterDraft>) => void;
  readOnly?: boolean;
};

export function SkillMatrixPanel({ draft, onChange, readOnly = false }: Props) {
  const proficiencies = new Set(draft.skillProficiencies ?? []);
  const skillStates = draft.skillStatesJson ?? {};
  const scores = draft.abilityScores ?? defaultAbilityScores();
  const pb = draft.proficiencyBonus ?? 2;
  const editable = !readOnly && onChange;

  function toggleSkill(slug: string) {
    const next = new Set(proficiencies);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    onChange?.({ skillProficiencies: [...next] });
  }

  function toggleExpertise(slug: string) {
    const state = skillStates[slug] ?? {};
    onChange?.({
      skillStatesJson: {
        ...skillStates,
        [slug]: { ...state, expertise: !state.expertise, proficient: true },
      },
      skillProficiencies: proficiencies.has(slug) ? draft.skillProficiencies : [...(draft.skillProficiencies ?? []), slug],
    });
  }

  const enabledSkills = AUXILIARY_PANZER_SKILLS.filter((s) => s.enabled);

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Skill Matrix</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {proficiencies.size} skill{proficiencies.size === 1 ? "" : "s"} marked proficient
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {enabledSkills.map((skill) => {
          const proficient = proficiencies.has(skill.slug);
          const expertise = skillStates[skill.slug]?.expertise ?? false;
          const abilityScore = scores[skill.abilityKey] ?? 10;
          const total = calculateSkillTotal(abilityScore, proficient, expertise, pb);
          return (
            <div
              key={skill.id}
              className={cn(
                "flex items-center justify-between gap-2 border border-border p-2",
                proficient && "border-primary/30",
              )}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium">{skill.hudLabel ?? skill.name}</p>
                <p className="text-xs text-muted-foreground">{skill.abilityKey.slice(0, 3).toUpperCase()}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-sm">{formatModifier(total)}</span>
                {editable ? (
                  <>
                    <button
                      type="button"
                      className={cn(styles.chip, "min-h-0 px-2 py-1 text-xs", proficient && styles.chipSelected)}
                      onClick={() => toggleSkill(skill.slug)}
                    >
                      Prof
                    </button>
                    {proficient ? (
                      <button
                        type="button"
                        className={cn(styles.chip, "min-h-0 px-2 py-1 text-xs", expertise && styles.chipSelected)}
                        onClick={() => toggleExpertise(skill.slug)}
                      >
                        Exp
                      </button>
                    ) : null}
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {expertise ? "Expertise" : proficient ? "Proficient" : "—"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
