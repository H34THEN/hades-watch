import {
  AUXILIARY_PANZER_SPECIES,
  AUXILIARY_PANZER_CLASSES,
  AUXILIARY_PANZER_BACKGROUNDS,
  AUXILIARY_PANZER_THEMES,
  AUXILIARY_PANZER_OVERLAYS,
  AUXILIARY_PANZER_CALLSIGN_FRAGMENTS,
  AUXILIARY_PANZER_CALLSIGN_SUFFIXES,
  AUXILIARY_PANZER_PERSONALITY_PROMPTS,
} from "@/lib/arcane-tools/auxiliary-panzer/seed-data";
import {
  autoAssignAbilitiesByClass,
  getProficiencyBonus,
  rollAbilitySet,
  STANDARD_ARRAY,
} from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { createEmptyDraft, defaultAbilityScores } from "@/lib/arcane-tools/auxiliary-panzer/schema";
import type {
  AuxiliaryPanzerAbilityKey,
  AuxiliaryPanzerRandomBuildConfig,
  AuxiliaryPanzerRandomBuildResult,
} from "@/lib/arcane-tools/auxiliary-panzer/types";

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function pickFromSlugs<T extends { slug: string; enabled: boolean }>(items: T[], allowed?: string[]): T {
  const pool = items.filter((i) => i.enabled && (!allowed?.length || allowed.includes(i.slug)));
  return pick(pool.length ? pool : items.filter((i) => i.enabled));
}

function generateCallsign(): string {
  return `${pick(AUXILIARY_PANZER_CALLSIGN_FRAGMENTS.entries)} ${pick(AUXILIARY_PANZER_CALLSIGN_SUFFIXES.entries)}`;
}

function pickPrompts() {
  const p = AUXILIARY_PANZER_PERSONALITY_PROMPTS;
  return {
    traits: [pick(p.traits)],
    ideals: [pick(p.ideals)],
    bonds: [pick(p.bonds)],
    flaws: [pick(p.flaws)],
    goals: [pick(p.goals)],
  };
}

export function randomizeCharacter(config: AuxiliaryPanzerRandomBuildConfig): AuxiliaryPanzerRandomBuildResult {
  const draft = createEmptyDraft();
  const choices: AuxiliaryPanzerRandomBuildResult["rollLog"]["choices"] = [];
  const warnings: string[] = [];
  const minLevel = config.levelRange?.min ?? 1;
  const maxLevel = config.levelRange?.max ?? 5;
  const level = minLevel + Math.floor(Math.random() * (maxLevel - minLevel + 1));
  draft.level = level;
  draft.proficiencyBonus = getProficiencyBonus(level);
  choices.push({ field: "level", result: String(level), method: "random" });

  const mode = config.mode;

  if (mode === "full" || mode === "mechanics") {
    const species = pickFromSlugs(AUXILIARY_PANZER_SPECIES, config.allowedSpeciesSlugs);
    draft.speciesId = species.id;
    draft.speciesName = species.name;
    draft.speed = species.defaultSpeed ?? 30;
    draft.speciesTraits = species.traitPlaceholders ?? [];
    choices.push({ field: "species", result: species.name, method: "random" });

    let classPool = AUXILIARY_PANZER_CLASSES.filter((c) => c.enabled);
    if (config.includeSpellcasters === false) {
      classPool = classPool.filter((c) => c.spellcastingType === "none");
    }
    const cls = pickFromSlugs(classPool, config.allowedClassSlugs);
    draft.classId = cls.id;
    draft.className = cls.name;
    draft.hitDice = `${level}${cls.hitDie ?? "d8"}`;
    draft.savingThrowProficiencies = cls.savingThrowProficiencies ?? [];
    draft.classFeatures = cls.featurePlaceholders ?? [];
    choices.push({ field: "class", result: cls.name, method: "random" });

    const bg = pickFromSlugs(AUXILIARY_PANZER_BACKGROUNDS, config.allowedBackgroundSlugs);
    draft.backgroundId = bg.id;
    draft.backgroundName = bg.name;
    draft.skillProficiencies = (bg.skillSuggestions ?? []).slice(0, 2);
    if (bg.featurePlaceholder) draft.backgroundFeatures = [bg.featurePlaceholder];
    choices.push({ field: "background", result: bg.name, method: "random" });

    const method = config.abilityMethod ?? "standard_array";
    if (method === "random_roll") {
      draft.abilityGenerationMethod = "random_roll";
      const rolls = rollAbilitySet();
      draft.abilityRollLogJson = {
        formula: "4d6 drop lowest x6",
        results: rolls,
        createdAt: new Date().toISOString(),
      };
      const priorities = cls.primaryAbilitySuggestions ?? ["strength", "dexterity", "constitution"];
      draft.abilityScores = autoAssignAbilitiesByClass(
        rolls.map((r) => r.total),
        [...priorities, ...(["intelligence", "wisdom", "charisma"] as AuxiliaryPanzerAbilityKey[])].slice(0, 6),
        defaultAbilityScores(),
      );
    } else {
      draft.abilityGenerationMethod = method === "point_spread" ? "point_spread" : "standard_array";
      const sorted = [...STANDARD_ARRAY];
      const priorities = cls.primaryAbilitySuggestions ?? ["strength", "dexterity", "constitution"];
      draft.abilityScores = autoAssignAbilitiesByClass(sorted, priorities as AuxiliaryPanzerAbilityKey[], defaultAbilityScores());
    }
    choices.push({ field: "abilities", result: method, method: "derived" });
  }

  if (mode === "full" || mode === "persona" || mode === "identity") {
    draft.personality = pickPrompts();
    if (!draft.characterName?.trim()) {
      draft.characterName = generateCallsign();
      choices.push({ field: "characterName", result: draft.characterName, method: "random" });
    }
  }

  if (mode === "full" || mode === "hades_overlay" || config.includeHadesWatchOverlay) {
    const overlay = pick(AUXILIARY_PANZER_OVERLAYS.filter((o) => o.enabled && o.mode !== "none"));
    draft.hadesWatchOverlay = {
      enabled: true,
      mode: overlay.mode,
      callsign: generateCallsign(),
      hudThemeId: overlay.recommendedThemeSlug,
      flavorTags: overlay.flavorTags,
    };
    choices.push({ field: "overlay", result: overlay.name, method: "random" });
  }

  if (mode === "full" || mode === "avatar") {
    draft.avatar = {
      speciesFrameId: draft.speciesId ? `frame-${draft.speciesName?.toLowerCase().replace(/\s+/g, "-")}` : undefined,
      classPoseId: "pose-default",
      colorPaletteId: pick(["palette-neon", "palette-ash", "palette-bone"]),
    };
    choices.push({ field: "avatar", result: "seed generated", method: "random" });
  }

  if (mode === "full") {
    const theme = pick(AUXILIARY_PANZER_THEMES.filter((t) => t.enabled));
    draft.themeJson = { themeSlug: theme.slug, useHudLabels: true };
    choices.push({ field: "theme", result: theme.name, method: "random" });
  }

  if (mode === "identity" && !draft.characterName) {
    draft.characterName = `Operative ${Math.floor(Math.random() * 900 + 100)}`;
  }

  return {
    characterDraft: draft,
    rollLog: {
      seed: config.seed,
      generatedAt: new Date().toISOString(),
      choices,
    },
    warnings,
  };
}
