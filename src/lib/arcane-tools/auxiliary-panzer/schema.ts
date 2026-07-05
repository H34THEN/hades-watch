import type { AuxiliaryPanzerCharacter } from "@/generated/prisma/client";
import { Prisma } from "@/generated/prisma/client";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { AP_ABILITY_KEYS } from "@/lib/arcane-tools/auxiliary-panzer/types";
import {
  createEmptyDraft,
  defaultAbilityScores,
  ensureAbilityScores,
} from "@/lib/arcane-tools/auxiliary-panzer/draft-defaults";
import { getProficiencyBonus } from "@/lib/arcane-tools/auxiliary-panzer/calculations";

export { createEmptyDraft, defaultAbilityScores, ensureAbilityScores };

function parseJson<T>(raw: unknown, fallback: T): T {
  if (raw == null) return fallback;
  return raw as T;
}

export function rowToCharacterDraft(row: AuxiliaryPanzerCharacter): AuxiliaryPanzerCharacterDraft {
  return {
    id: row.id,
    userId: row.userId,
    characterName: row.characterName,
    playerName: row.playerName ?? undefined,
    speciesId: row.speciesId ?? undefined,
    speciesName: row.speciesName ?? undefined,
    classId: row.classId ?? undefined,
    className: row.className ?? undefined,
    subclassName: row.subclassName ?? undefined,
    backgroundId: row.backgroundId ?? undefined,
    backgroundName: row.backgroundName ?? undefined,
    level: row.level,
    experiencePoints: row.experiencePoints ?? undefined,
    alignment: row.alignment ?? undefined,
    pronouns: row.pronouns ?? undefined,
    age: row.age ?? undefined,
    height: row.height ?? undefined,
    weight: row.weight ?? undefined,
    appearanceNotes: row.appearanceNotes ?? undefined,
    abilityGenerationMethod: row.abilityGenerationMethod as AuxiliaryPanzerCharacterDraft["abilityGenerationMethod"],
    abilityScores: parseJson(row.abilityScoresJson, defaultAbilityScores()),
    abilityRollLogJson: parseJson(row.abilityRollLogJson, undefined),
    proficiencyBonus: row.proficiencyBonus,
    savingThrowProficiencies: parseJson(row.savingThrowProficiencies, []),
    skillProficiencies: parseJson(row.skillProficiencies, []),
    skillStatesJson: parseJson(row.skillStatesJson, {}),
    armorClass: row.armorClass ?? undefined,
    initiative: row.initiative ?? undefined,
    speed: row.speed ?? undefined,
    movementJson: parseJson(row.movementJson, undefined),
    maxHitPoints: row.maxHitPoints ?? undefined,
    currentHitPoints: row.currentHitPoints ?? undefined,
    temporaryHitPoints: row.temporaryHitPoints ?? undefined,
    hitDice: row.hitDice ?? undefined,
    hitPointLogJson: parseJson(row.hitPointLogJson, undefined),
    senses: parseJson(row.sensesJson, undefined),
    languages: parseJson(row.languagesJson, undefined),
    proficiencies: parseJson(row.proficienciesJson, undefined),
    tools: parseJson(row.toolsJson, undefined),
    attacks: parseJson(row.attacksJson, []),
    equipment: parseJson(row.equipmentJson, []),
    currency: parseJson(row.currencyJson, undefined),
    classFeatures: parseJson(row.classFeaturesJson, []),
    speciesTraits: parseJson(row.speciesTraitsJson, []),
    backgroundFeatures: parseJson(row.backgroundFeaturesJson, []),
    feats: parseJson(row.featsJson, []),
    customFeaturesJson: parseJson(row.customFeaturesJson, []),
    spellcasting: parseJson(row.spellcastingJson, { spells: [], spellSlots: [] }),
    personality: parseJson(row.personalityJson, {}),
    hadesWatchOverlay: parseJson(row.overlayJson, { enabled: false, mode: "none" }),
    avatar: parseJson(row.avatarJson, {}),
    themeJson: parseJson(row.themeJson, { themeSlug: "panzer-terminal", useHudLabels: true }),
    exportSettingsJson: parseJson(row.exportSettingsJson, {}),
    playStateJson: parseJson(row.playStateJson, {}),
    sessionNotesJson: parseJson(row.sessionNotesJson, []),
    levelHistoryJson: parseJson(row.levelHistoryJson, []),
    notes: row.notes ?? undefined,
    buildStatus: row.buildStatus as AuxiliaryPanzerCharacterDraft["buildStatus"],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function jsonOptional(value: unknown) {
  if (value == null) return Prisma.JsonNull;
  return value as Prisma.InputJsonValue;
}

export function draftToPrismaData(draft: AuxiliaryPanzerCharacterDraft, userId: string) {
  const level = draft.level ?? 1;
  const pb = draft.proficiencyBonus ?? getProficiencyBonus(level);
  const scores = draft.abilityScores ?? defaultAbilityScores();
  for (const k of AP_ABILITY_KEYS) {
    if (scores[k] == null) scores[k] = 10;
  }

  return {
    userId,
    characterName: draft.characterName?.trim() || "Unnamed Operative",
    playerName: draft.playerName?.trim() || null,
    speciesId: draft.speciesId ?? null,
    speciesName: draft.speciesName ?? null,
    classId: draft.classId ?? null,
    className: draft.className ?? null,
    subclassName: draft.subclassName ?? null,
    backgroundId: draft.backgroundId ?? null,
    backgroundName: draft.backgroundName ?? null,
    level,
    experiencePoints: draft.experiencePoints ?? null,
    alignment: draft.alignment ?? null,
    pronouns: draft.pronouns ?? null,
    age: draft.age ?? null,
    height: draft.height ?? null,
    weight: draft.weight ?? null,
    appearanceNotes: draft.appearanceNotes ?? null,
    abilityGenerationMethod: draft.abilityGenerationMethod ?? "manual",
    abilityScoresJson: scores as Prisma.InputJsonValue,
    abilityRollLogJson: jsonOptional(draft.abilityRollLogJson),
    proficiencyBonus: pb,
    savingThrowProficiencies: (draft.savingThrowProficiencies ?? []) as Prisma.InputJsonValue,
    skillProficiencies: (draft.skillProficiencies ?? []) as Prisma.InputJsonValue,
    skillStatesJson: (draft.skillStatesJson ?? {}) as Prisma.InputJsonValue,
    armorClass: draft.armorClass ?? null,
    initiative: draft.initiative ?? null,
    speed: draft.speed ?? null,
    movementJson: jsonOptional(draft.movementJson),
    maxHitPoints: draft.maxHitPoints ?? null,
    currentHitPoints: draft.currentHitPoints ?? null,
    temporaryHitPoints: draft.temporaryHitPoints ?? null,
    hitDice: draft.hitDice ?? null,
    hitPointLogJson: jsonOptional(draft.hitPointLogJson),
    sensesJson: jsonOptional(draft.senses),
    languagesJson: jsonOptional(draft.languages),
    proficienciesJson: jsonOptional(draft.proficiencies),
    toolsJson: jsonOptional(draft.tools),
    attacksJson: (draft.attacks ?? []) as Prisma.InputJsonValue,
    equipmentJson: (draft.equipment ?? []) as Prisma.InputJsonValue,
    currencyJson: jsonOptional(draft.currency),
    classFeaturesJson: (draft.classFeatures ?? []) as Prisma.InputJsonValue,
    speciesTraitsJson: (draft.speciesTraits ?? []) as Prisma.InputJsonValue,
    backgroundFeaturesJson: (draft.backgroundFeatures ?? []) as Prisma.InputJsonValue,
    featsJson: (draft.feats ?? []) as Prisma.InputJsonValue,
    customFeaturesJson: jsonOptional(draft.customFeaturesJson),
    spellcastingJson: jsonOptional(draft.spellcasting),
    personalityJson: jsonOptional(draft.personality),
    overlayJson: jsonOptional(draft.hadesWatchOverlay),
    avatarJson: jsonOptional(draft.avatar),
    themeJson: jsonOptional(draft.themeJson),
    exportSettingsJson: jsonOptional(draft.exportSettingsJson),
    playStateJson: jsonOptional(draft.playStateJson),
    sessionNotesJson: jsonOptional(draft.sessionNotesJson),
    levelHistoryJson: jsonOptional(draft.levelHistoryJson),
    notes: draft.notes ?? null,
    buildStatus: draft.buildStatus ?? "draft",
    isArchived: draft.buildStatus === "archived",
  };
}
