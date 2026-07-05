import type {
  AuxiliaryPanzerAbilityKey,
  AuxiliaryPanzerCharacterDraft,
} from "@/lib/arcane-tools/auxiliary-panzer/types";
import { AP_ABILITY_KEYS } from "@/lib/arcane-tools/auxiliary-panzer/types";

export function defaultAbilityScores(): Record<AuxiliaryPanzerAbilityKey, number> {
  return {
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,
  };
}

export function createEmptyDraft(): AuxiliaryPanzerCharacterDraft {
  return {
    characterName: "",
    level: 1,
    abilityScores: defaultAbilityScores(),
    abilityGenerationMethod: "manual",
    proficiencyBonus: 2,
    savingThrowProficiencies: [],
    skillProficiencies: [],
    buildStatus: "draft",
    equipment: [],
    attacks: [],
    classFeatures: [],
    speciesTraits: [],
    backgroundFeatures: [],
    feats: [],
    personality: {},
    hadesWatchOverlay: { enabled: false, mode: "none" },
    avatar: {},
    themeJson: { themeSlug: "panzer-terminal", useHudLabels: true },
    spellcasting: { spells: [], spellSlots: [] },
  };
}

export function ensureAbilityScores(
  scores?: Partial<Record<AuxiliaryPanzerAbilityKey, number>>,
): Record<AuxiliaryPanzerAbilityKey, number> {
  const base = defaultAbilityScores();
  for (const key of AP_ABILITY_KEYS) {
    if (scores?.[key] != null) base[key] = scores[key]!;
  }
  return base;
}
