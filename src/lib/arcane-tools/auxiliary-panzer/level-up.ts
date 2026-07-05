import { getProficiencyBonus } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import type {
  AuxiliaryPanzerCharacterDraft,
  AuxiliaryPanzerFeature,
  AuxiliaryPanzerLevelHistoryEntry,
} from "@/lib/arcane-tools/auxiliary-panzer/types";
import { nextAuxiliaryPanzerId } from "@/lib/arcane-tools/auxiliary-panzer/client-utils";

export type LevelUpInput = {
  newLevel: number;
  hpIncrease?: number;
  featureNote?: string;
  spellcastingNote?: string;
  asiNote?: string;
  notes?: string;
};

export function applyLevelUp(
  draft: AuxiliaryPanzerCharacterDraft,
  input: LevelUpInput,
): AuxiliaryPanzerCharacterDraft {
  const fromLevel = draft.level ?? 1;
  const toLevel = input.newLevel;
  if (toLevel <= fromLevel) return draft;

  const pb = getProficiencyBonus(toLevel);
  const maxHp = (draft.maxHitPoints ?? 0) + (input.hpIncrease ?? 0);
  const currentHp =
    draft.currentHitPoints != null
      ? draft.currentHitPoints + (input.hpIncrease ?? 0)
      : maxHp > 0
        ? maxHp
        : undefined;

  const newFeatures: AuxiliaryPanzerFeature[] = [...(draft.classFeatures ?? [])];
  if (input.featureNote?.trim()) {
    newFeatures.push({
      id: nextAuxiliaryPanzerId("level-feature"),
      name: `Level ${toLevel} Feature Slot`,
      source: "class",
      levelGained: toLevel,
      summary: input.featureNote.trim(),
      tags: ["level-up", "placeholder"],
    });
  }

  const historyEntry: AuxiliaryPanzerLevelHistoryEntry = {
    fromLevel,
    toLevel,
    changedAt: new Date().toISOString(),
    hpChange: input.hpIncrease,
    notes: input.notes,
    featureNotes: [input.featureNote, input.spellcastingNote, input.asiNote]
      .filter(Boolean)
      .join(" · ") || undefined,
  };

  return {
    ...draft,
    level: toLevel,
    proficiencyBonus: pb,
    maxHitPoints: maxHp > 0 ? maxHp : draft.maxHitPoints,
    currentHitPoints: currentHp,
    classFeatures: newFeatures,
    levelHistoryJson: [...(draft.levelHistoryJson ?? []), historyEntry],
    notes: input.notes
      ? [draft.notes, `Level ${toLevel}: ${input.notes}`].filter(Boolean).join("\n\n")
      : draft.notes,
  };
}
