import type {
  AuxiliaryPanzerAbilityKey,
  AuxiliaryPanzerCharacterDraft,
  AuxiliaryPanzerSpellcasting,
} from "@/lib/arcane-tools/auxiliary-panzer/types";

export function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : String(mod);
}

export function getProficiencyBonus(level: number): number {
  if (level <= 4) return 2;
  if (level <= 8) return 3;
  if (level <= 12) return 4;
  if (level <= 16) return 5;
  return 6;
}

export function calculateSavingThrowTotal(
  abilityScore: number,
  proficient: boolean,
  proficiencyBonus: number,
  bonus = 0,
): number {
  return getAbilityModifier(abilityScore) + (proficient ? proficiencyBonus : 0) + bonus;
}

export function calculateSkillTotal(
  abilityScore: number,
  proficient: boolean,
  expertise: boolean,
  proficiencyBonus: number,
  bonus = 0,
): number {
  const prof = proficient ? proficiencyBonus : 0;
  const exp = expertise && proficient ? proficiencyBonus : 0;
  return getAbilityModifier(abilityScore) + prof + exp + bonus;
}

export function calculateInitiative(dexScore: number, bonus = 0): number {
  return getAbilityModifier(dexScore) + bonus;
}

export function calculateSpellSaveDC(
  spellcastingAbilityScore: number,
  proficiencyBonus: number,
  customBonus = 0,
): number {
  return 8 + proficiencyBonus + getAbilityModifier(spellcastingAbilityScore) + customBonus;
}

export function calculateSpellAttackBonus(
  spellcastingAbilityScore: number,
  proficiencyBonus: number,
  customBonus = 0,
): number {
  return proficiencyBonus + getAbilityModifier(spellcastingAbilityScore) + customBonus;
}

export function deriveSuggestedAC(dexMod: number, armorBase?: number): number | undefined {
  if (armorBase == null) return undefined;
  return armorBase + dexMod;
}

export function deriveHitDice(hitDie?: string, level = 1): string {
  if (!hitDie) return `1d8`;
  const die = hitDie.replace("d", "");
  return `${level}d${die}`;
}

export function deriveMovement(speciesSpeed?: number): number {
  return speciesSpeed ?? 30;
}

export function roll4d6DropLowest(): { dice: number[]; dropped: number[]; total: number } {
  const dice = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
  const sorted = [...dice].sort((a, b) => a - b);
  const dropped = [sorted[0]!];
  const kept = sorted.slice(1);
  return { dice, dropped, total: kept.reduce((a, b) => a + b, 0) };
}

export function rollAbilitySet(count = 6) {
  return Array.from({ length: count }, () => roll4d6DropLowest());
}

export function autoAssignAbilitiesByClass(
  rolls: number[],
  priorities: AuxiliaryPanzerAbilityKey[],
  scores: Record<AuxiliaryPanzerAbilityKey, number>,
): Record<AuxiliaryPanzerAbilityKey, number> {
  const sorted = [...rolls].sort((a, b) => b - a);
  const next = { ...scores };
  priorities.forEach((key, i) => {
    if (sorted[i] != null) next[key] = sorted[i]!;
  });
  return next;
}

export function syncSpellcastingDerived(spellcasting: AuxiliaryPanzerSpellcasting | undefined, draft: AuxiliaryPanzerCharacterDraft) {
  if (!spellcasting?.spellcastingAbility || !draft.abilityScores) return spellcasting;
  const score = draft.abilityScores[spellcasting.spellcastingAbility];
  const pb = draft.proficiencyBonus ?? getProficiencyBonus(draft.level ?? 1);
  return {
    ...spellcasting,
    spellSaveDC: calculateSpellSaveDC(score, pb),
    spellAttackBonus: calculateSpellAttackBonus(score, pb),
  };
}

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8] as const;

export const DEFAULT_POINT_BUY = {
  id: "generic-point-buy",
  name: "Generic Point Buy",
  startingScore: 8,
  minScore: 8,
  maxScore: 15,
  pointsAvailable: 27,
  costByScore: { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 } as Record<number, number>,
};

export function pointBuySpent(scores: Record<AuxiliaryPanzerAbilityKey, number>): number {
  return Object.values(scores).reduce((sum, s) => sum + (DEFAULT_POINT_BUY.costByScore[s] ?? 0), 0);
}
