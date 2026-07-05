export type AuxiliaryPanzerAbilityKey =
  | "strength"
  | "dexterity"
  | "constitution"
  | "intelligence"
  | "wisdom"
  | "charisma";

export type AuxiliaryPanzerAbilityGenerationMethod =
  | "point_spread"
  | "standard_array"
  | "point_buy"
  | "random_roll"
  | "manual";

export type AuxiliaryPanzerOptionSource = "seed" | "user" | "admin" | "import";

export type AuxiliaryPanzerLicenseTag =
  | "generic"
  | "open"
  | "user_entered"
  | "custom";

export type AuxiliaryPanzerFeatureSource =
  | "class"
  | "subclass"
  | "species"
  | "background"
  | "feat"
  | "item"
  | "campaign"
  | "custom";

export type AuxiliaryPanzerHitDie = "d6" | "d8" | "d10" | "d12" | "custom";

export type AuxiliaryPanzerSpellcastingType =
  | "none"
  | "full"
  | "half"
  | "third"
  | "pact"
  | "custom";

export type AuxiliaryPanzerOverlayMode =
  | "none"
  | "hades_watch"
  | "chthonic_uprising"
  | "underworld_mercenary"
  | "black_clinic"
  | "oracle_static"
  | "labyrinth_forge"
  | "styx_riot"
  | "cerberus_gate"
  | "custom";

export type AuxiliaryPanzerEquipmentCategory =
  | "armor"
  | "weapon"
  | "adventuring-gear"
  | "tool"
  | "focus"
  | "pack"
  | "consumable"
  | "treasure"
  | "custom";

export type AuxiliaryPanzerProficiencyCategory =
  | "armor"
  | "weapon"
  | "tool"
  | "language"
  | "vehicle"
  | "instrument"
  | "game"
  | "custom";

export type AuxiliaryPanzerThemeCategory =
  | "base"
  | "species"
  | "class"
  | "background"
  | "hades_watch"
  | "custom";

export type AuxiliaryPanzerRandomBuildMode =
  | "full"
  | "identity"
  | "mechanics"
  | "persona"
  | "avatar"
  | "hades_overlay";

export type AuxiliaryPanzerAttackType = "melee" | "ranged" | "spell" | "custom";

export type AuxiliaryPanzerEquipmentItemCategory =
  | "armor"
  | "weapon"
  | "tool"
  | "gear"
  | "focus"
  | "consumable"
  | "treasure"
  | "custom";

export type AuxiliaryPanzerOptionBase = {
  id: string;
  slug: string;
  name: string;
  shortName?: string;
  summary: string;
  icon: string;
  tags?: string[];
  source: AuxiliaryPanzerOptionSource;
  licenseTag?: AuxiliaryPanzerLicenseTag;
  enabled: boolean;
  sortOrder?: number;
};

export type AuxiliaryPanzerFeature = {
  id: string;
  name: string;
  source: AuxiliaryPanzerFeatureSource;
  levelGained?: number;
  summary: string;
  rulesNote?: string;
  uses?: {
    max?: number;
    current?: number;
    resetOn?: "short_rest" | "long_rest" | "daily" | "session" | "custom";
  };
  tags?: string[];
  icon?: string;
  isUserEntered?: boolean;
};

export type AuxiliaryPanzerSpeciesOption = AuxiliaryPanzerOptionBase & {
  type: "species";
  defaultSpeed?: number;
  sizeOptions?: string[];
  suggestedAbilityTags?: AuxiliaryPanzerAbilityKey[];
  senses?: string[];
  languages?: string[];
  traitPlaceholders?: AuxiliaryPanzerFeature[];
  recommendedThemes?: string[];
  recommendedAvatarFrames?: string[];
};

export type AuxiliaryPanzerClassOption = AuxiliaryPanzerOptionBase & {
  type: "class";
  hitDie?: AuxiliaryPanzerHitDie;
  primaryAbilitySuggestions?: AuxiliaryPanzerAbilityKey[];
  savingThrowProficiencies?: AuxiliaryPanzerAbilityKey[];
  armorTraining?: string[];
  weaponTraining?: string[];
  toolTraining?: string[];
  spellcastingType?: AuxiliaryPanzerSpellcastingType;
  spellcastingAbility?: AuxiliaryPanzerAbilityKey;
  skillPickConfig?: {
    choose: number;
    from: string[];
  };
  featurePlaceholders?: AuxiliaryPanzerFeature[];
  recommendedThemes?: string[];
  recommendedAvatarPoses?: string[];
};

export type AuxiliaryPanzerBackgroundOption = AuxiliaryPanzerOptionBase & {
  type: "background";
  skillSuggestions?: string[];
  toolSuggestions?: string[];
  languageSuggestions?: string[];
  equipmentSuggestions?: string[];
  featurePlaceholder?: AuxiliaryPanzerFeature;
  personalityPrompts?: {
    traits?: string[];
    ideals?: string[];
    bonds?: string[];
    flaws?: string[];
  };
  recommendedThemes?: string[];
  recommendedAvatarScenes?: string[];
};

export type AuxiliaryPanzerSkillOption = AuxiliaryPanzerOptionBase & {
  type: "skill";
  abilityKey: AuxiliaryPanzerAbilityKey;
  hudLabel?: string;
};

export type AuxiliaryPanzerProficiency = {
  id: string;
  name: string;
  category: AuxiliaryPanzerProficiencyCategory;
  slug: string;
  summary?: string;
  icon: string;
  source: AuxiliaryPanzerOptionSource;
};

export type AuxiliaryPanzerEquipmentOption = AuxiliaryPanzerOptionBase & {
  type: "equipment";
  category: AuxiliaryPanzerEquipmentCategory;
  cost?: {
    amount: number;
    currency: string;
  };
  weight?: number;
  mechanical?: {
    armorClassBase?: number;
    armorClassFormula?: string;
    damage?: string;
    damageType?: string;
    properties?: string[];
    range?: string;
    requiresProficiency?: string[];
  };
};

export type AuxiliaryPanzerSpellOption = AuxiliaryPanzerOptionBase & {
  type: "spell";
  level: number;
  school?: string;
  castingTime?: string;
  range?: string;
  components?: string[];
  duration?: string;
  concentration?: boolean;
  ritual?: boolean;
  classTags?: string[];
  rulesNote?: string;
};

export type AuxiliaryPanzerThemePalette = {
  background: string;
  panel: string;
  text: string;
  mutedText: string;
  accent: string;
  accent2?: string;
  danger?: string;
  success?: string;
  border?: string;
};

export type AuxiliaryPanzerTheme = {
  id: string;
  slug: string;
  name: string;
  category: AuxiliaryPanzerThemeCategory;
  summary: string;
  icon: string;
  palette: AuxiliaryPanzerThemePalette;
  cssVariables?: Record<string, string>;
  recommendedFor?: {
    speciesSlugs?: string[];
    classSlugs?: string[];
    backgroundSlugs?: string[];
    overlayModes?: string[];
  };
  accessibilityNotes?: string;
  enabled: boolean;
};

export type AuxiliaryPanzerOverlayDefinition = {
  id: string;
  mode: AuxiliaryPanzerOverlayMode;
  name: string;
  summary: string;
  icon: string;
  flavorTags?: string[];
  colorDirection?: string[];
  recommendedThemeSlug?: string;
  enabled: boolean;
};

export type AuxiliaryPanzerRandomTable = {
  id: string;
  slug: string;
  name: string;
  entries: string[];
};

export type AuxiliaryPanzerPersonalityPrompts = {
  traits: string[];
  ideals: string[];
  bonds: string[];
  flaws: string[];
  goals: string[];
  allies: string[];
  rivals: string[];
  secrets: string[];
  comforts: string[];
};

export type AuxiliaryPanzerAttack = {
  id: string;
  name: string;
  attackType: AuxiliaryPanzerAttackType;
  abilityKey?: AuxiliaryPanzerAbilityKey;
  attackBonus?: number;
  damage?: string;
  damageType?: string;
  range?: string;
  notes?: string;
  source?: "class" | "species" | "equipment" | "spell" | "custom";
  icon?: string;
};

export type AuxiliaryPanzerEquipment = {
  id: string;
  name: string;
  category: AuxiliaryPanzerEquipmentItemCategory;
  quantity: number;
  weight?: number;
  equipped?: boolean;
  description?: string;
  notes?: string;
  icon?: string;
  source?: AuxiliaryPanzerOptionSource;
};

export type AuxiliaryPanzerCurrency = {
  copper?: number;
  silver?: number;
  electrum?: number;
  gold?: number;
  platinum?: number;
  custom?: Record<string, number>;
};

export type AuxiliaryPanzerSpellSlot = {
  level: number;
  max: number;
  used: number;
};

export type AuxiliaryPanzerSpell = {
  id: string;
  name: string;
  level: number;
  school?: string;
  castingTime?: string;
  range?: string;
  components?: string[];
  duration?: string;
  concentration?: boolean;
  ritual?: boolean;
  prepared?: boolean;
  summary?: string;
  rulesNote?: string;
  source?: AuxiliaryPanzerOptionSource;
  icon?: string;
};

export type AuxiliaryPanzerSpellcasting = {
  spellcastingClass?: string;
  spellcastingAbility?: AuxiliaryPanzerAbilityKey;
  spellSaveDC?: number;
  spellAttackBonus?: number;
  casterLevel?: number;
  pactMagic?: boolean;
  preparedSpellIds?: string[];
  knownSpellIds?: string[];
  spellSlots?: AuxiliaryPanzerSpellSlot[];
  spells?: AuxiliaryPanzerSpell[];
  notes?: string;
};

export type AuxiliaryPanzerOverlay = {
  enabled: boolean;
  mode: AuxiliaryPanzerOverlayMode;
  callsign?: string;
  registryNumber?: string;
  factionSlug?: string;
  factionTitle?: string;
  dossierStamp?: string;
  hudThemeId?: string;
  flavorTags?: string[];
  displayWarnings?: string[];
};

export type AuxiliaryPanzerAvatar = {
  avatarId?: string;
  portraitUrl?: string;
  tokenUrl?: string;
  fullBodyUrl?: string;
  speciesFrameId?: string;
  classPoseId?: string;
  backgroundSceneId?: string;
  equipmentLayerIds?: string[];
  colorPaletteId?: string;
  expressionId?: string;
  iconId?: string;
  altText?: string;
  userUploaded?: boolean;
  assetCredits?: string;
};

export type AuxiliaryPanzerPersonality = {
  traits?: string[];
  ideals?: string[];
  bonds?: string[];
  flaws?: string[];
  backstory?: string;
  goals?: string[];
  allies?: string[];
  rivals?: string[];
  secrets?: string[];
  fears?: string[];
  comforts?: string[];
  quotes?: string[];
};

export type AuxiliaryPanzerMovement = {
  walking?: number;
  climbing?: number;
  swimming?: number;
  flying?: number;
  burrowing?: number;
  hover?: boolean;
  notes?: string;
};

export type AuxiliaryPanzerAbilityRollLog = {
  formula: string;
  results: {
    abilityKey?: AuxiliaryPanzerAbilityKey;
    dice: number[];
    dropped?: number[];
    total: number;
  }[];
  seed?: string;
  createdAt: string;
};

export type AuxiliaryPanzerHitPointLog = {
  level: number;
  method: "manual" | "average" | "rolled";
  hitDie?: string;
  roll?: number;
  constitutionModifier?: number;
  totalAdded: number;
  notes?: string;
};

export type AbilityPointBuyConfig = {
  id: string;
  name: string;
  startingScore: number;
  minScore: number;
  maxScore: number;
  pointsAvailable: number;
  costByScore: Record<number, number>;
};

export type AuxiliaryPanzerRandomBuildConfig = {
  mode: AuxiliaryPanzerRandomBuildMode;
  levelRange?: {
    min: number;
    max: number;
  };
  allowedSpeciesSlugs?: string[];
  allowedClassSlugs?: string[];
  allowedBackgroundSlugs?: string[];
  abilityMethod?: "standard_array" | "point_spread" | "random_roll";
  coherence?: "chaotic" | "balanced" | "archetypal";
  includeSpellcasters?: boolean;
  includeHadesWatchOverlay?: boolean;
  seed?: string;
};

export type AuxiliaryPanzerRandomBuildResult = {
  characterDraft: Partial<AuxiliaryPanzerCharacter>;
  rollLog: {
    seed?: string;
    generatedAt: string;
    choices: {
      field: string;
      result: string;
      method: "random" | "weighted" | "derived" | "user_config";
      notes?: string;
    }[];
  };
  warnings?: string[];
};

export type AuxiliaryPanzerAvatarBuildRequest = {
  characterId: string;
  speciesSlug?: string;
  classSlug?: string;
  backgroundSlug?: string;
  overlayMode?: AuxiliaryPanzerOverlay["mode"];
  preferredPaletteId?: string;
  requestedAssets?: {
    portrait?: boolean;
    token?: boolean;
    fullBody?: boolean;
    frame?: boolean;
  };
  userPrompt?: string;
};

export type AuxiliaryPanzerCharacter = {
  id: string;
  userId: string;
  characterName: string;
  playerName?: string;

  speciesId?: string;
  speciesName?: string;
  classId?: string;
  className?: string;
  subclassName?: string;
  backgroundId?: string;
  backgroundName?: string;

  level: number;
  experiencePoints?: number;
  alignment?: string;
  pronouns?: string;
  age?: string;
  height?: string;
  weight?: string;
  appearanceNotes?: string;

  abilityScores: Record<AuxiliaryPanzerAbilityKey, number>;
  abilityGenerationMethod: AuxiliaryPanzerAbilityGenerationMethod;

  proficiencyBonus: number;
  savingThrowProficiencies: string[];
  skillProficiencies: string[];

  armorClass?: number;
  initiative?: number;
  speed?: number;
  maxHitPoints?: number;
  currentHitPoints?: number;
  temporaryHitPoints?: number;
  hitDice?: string;

  senses?: string[];
  languages?: string[];
  proficiencies?: string[];
  tools?: string[];

  attacks?: AuxiliaryPanzerAttack[];
  equipment?: AuxiliaryPanzerEquipment[];
  currency?: AuxiliaryPanzerCurrency;

  classFeatures?: AuxiliaryPanzerFeature[];
  speciesTraits?: AuxiliaryPanzerFeature[];
  backgroundFeatures?: AuxiliaryPanzerFeature[];
  feats?: AuxiliaryPanzerFeature[];

  spellcasting?: AuxiliaryPanzerSpellcasting;
  personality?: AuxiliaryPanzerPersonality;
  hadesWatchOverlay?: AuxiliaryPanzerOverlay;
  avatar?: AuxiliaryPanzerAvatar;

  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type AuxiliaryPanzerCharacterDraft = Partial<AuxiliaryPanzerCharacter> & {
  buildStatus?: "draft" | "complete" | "archived";
  skillStatesJson?: Record<string, { proficient?: boolean; expertise?: boolean; notes?: string }>;
  abilityRollLogJson?: AuxiliaryPanzerAbilityRollLog;
  movementJson?: AuxiliaryPanzerMovement;
  hitPointLogJson?: AuxiliaryPanzerHitPointLog[];
  customFeaturesJson?: AuxiliaryPanzerFeature[];
  themeJson?: { themeSlug?: string; useHudLabels?: boolean };
  exportSettingsJson?: Record<string, unknown>;
  playStateJson?: AuxiliaryPanzerPlayState;
  sessionNotesJson?: AuxiliaryPanzerSessionNote[];
  levelHistoryJson?: AuxiliaryPanzerLevelHistoryEntry[];
};

export type AuxiliaryPanzerDeathSaves = {
  enabled: boolean;
  successes: number;
  failures: number;
};

export type AuxiliaryPanzerPlayState = {
  deathSaves?: AuxiliaryPanzerDeathSaves;
  hitDiceUsed?: number;
  pinnedSpellIds?: string[];
};

export type AuxiliaryPanzerSessionNote = {
  id: string;
  title?: string;
  body: string;
  tags?: string[];
  createdAt: string;
  updatedAt?: string;
};

export type AuxiliaryPanzerLevelHistoryEntry = {
  fromLevel: number;
  toLevel: number;
  changedAt: string;
  hpChange?: number;
  notes?: string;
  featureNotes?: string;
};

export type AuxiliaryPanzerExportOptions = {
  includePrivateNotes?: boolean;
  includeAvatarMetadata?: boolean;
  includePlayTrackers?: boolean;
  includeSessionNotes?: boolean;
  includeArchivedFields?: boolean;
};

export const AP_EXPORT_SCHEMA = "auxiliary-panzer-character-v2";
export const AP_EXPORT_SCHEMA_V1 = "auxiliary-panzer-character-v1";
export const AP_DRAFT_STORAGE_KEY = "auxiliary-panzer-draft-v1";

export const AP_ABILITY_KEYS: AuxiliaryPanzerAbilityKey[] = [
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
];

export const AP_ABILITY_LABELS: Record<AuxiliaryPanzerAbilityKey, string> = {
  strength: "Force Core",
  dexterity: "Reflex Core",
  constitution: "Vital Core",
  intelligence: "Logic Core",
  wisdom: "Instinct Core",
  charisma: "Signal Core",
};

export const AP_BUILDER_STEPS = [
  { id: "mode", label: "Mode" },
  { id: "identity", label: "Identity" },
  { id: "species", label: "Species Frame" },
  { id: "class", label: "Class Engine" },
  { id: "background", label: "Origin File" },
  { id: "abilities", label: "Ability Core" },
  { id: "skills", label: "Skill Matrix" },
  { id: "vitals", label: "Vital Systems" },
  { id: "loadout", label: "Loadout Bay" },
  { id: "spells", label: "Spell Grid" },
  { id: "traits", label: "Trait Archive" },
  { id: "persona", label: "Persona Log" },
  { id: "avatar", label: "Avatar Forge" },
  { id: "theme", label: "HUD Skin" },
  { id: "review", label: "Review / Save" },
] as const;

export const AP_SAFETY_COPY =
  "Fictional tabletop equipment only. This tool does not replace official rulebooks or provide real-world tactical guidance.";

export const AP_MOTTO = "Build the dossier. Keep the table yours.";
