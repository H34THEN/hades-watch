export type SigilveinAett = "freyja" | "heimdall" | "tyr";

export type SigilveinRuneOrientation = "upright" | "shadow";

export type SigilveinShadowMode = "off" | "gentle" | "standard" | "deep-shadow";

export type SigilveinCastMode = "random" | "manual" | "daily_seeded";

export type SigilveinDisplayMode = "terminal" | "shrine" | "dossier" | "plain";

export type SigilveinRune = {
  id: string;
  slug: string;
  order: number;
  aett: SigilveinAett;
  runeName: string;
  unicodeGlyph: string;
  transliteration: string;
  literalMeaning: string;
  coreKeywords: string[];
  uprightKeywords: string[];
  shadowKeywords: string[];
  hadesWatchTitle: string;
  hadesWatchSignal: string;
  uprightMeaning: string;
  shadowMeaning: string;
  reflectionPrompt: string;
  culturalNote?: string;
  uiIcon: string;
  colorToken: string;
  alt: string;
};

export type SigilveinSpreadPosition = {
  id: string;
  label: string;
  order: number;
  meaning: string;
  uiPlacement?: { x: number; y: number; rotation?: number };
};

export type SigilveinSpread = {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  runeCount: number;
  purpose: string;
  positions: SigilveinSpreadPosition[];
  safetyNote?: string;
  recommendedFor: string[];
  uiIcon: string;
};

export type SigilveinCastRune = {
  runeSlug: string;
  positionId: string;
  positionLabel: string;
  positionMeaning: string;
  order: number;
  orientation: SigilveinRuneOrientation;
  drawnAt?: string;
};

export type SigilveinReadingPayload = {
  spreadSlug: string;
  spreadTitle: string;
  castMode: SigilveinCastMode;
  shadowMode: SigilveinShadowMode;
  displayMode: SigilveinDisplayMode;
  themeSlug?: string;
  question?: string;
  intention?: string;
  castRunes: SigilveinCastRune[];
  summary?: string;
  generatedAt: string;
};

export type SigilveinRuneCastSize = "small" | "medium" | "large" | "max";

export type SigilveinUserSettings = {
  defaultSpreadSlug: string;
  defaultCastMode: SigilveinCastMode;
  defaultShadowMode: SigilveinShadowMode;
  defaultDisplayMode: SigilveinDisplayMode;
  showCulturalNotes: boolean;
  showTransliteration: boolean;
  plainLanguageMode: boolean;
  cardAnimation: "off" | "subtle" | "standard";
  safetyReminders: "always" | "compact";
  runeImageTheme: string;
  castingBackgroundSlug: string;
  customBackgroundUrl?: string;
  customBackgroundDataUrl?: string;
  dimBackground: boolean;
  scatterAnimation: boolean;
  forceGlyphFallback: boolean;
  runeCastSize: SigilveinRuneCastSize;
  defaultDailySpreadSlug: "single-glyph" | "underworld-thread";
  defaultLedgerView: "list" | "grid" | "compact";
  showDailyGlyphOnDashboard: boolean;
  enableCirceJournalEcho: boolean;
  replayScatterAnimation: boolean;
  exportIncludeNotes: boolean;
  exportIncludeTags: boolean;
  exportIncludeCulturalNotes: boolean;
  exportIncludeImageReferences: boolean;
};

export type SigilveinLedgerReading = {
  id: string;
  spreadSlug: string;
  spreadTitle: string;
  castMode: string;
  shadowMode: string;
  displayMode: string;
  themeSlug: string | null;
  question: string | null;
  intention: string | null;
  castRunes: SigilveinCastRune[];
  summary: string | null;
  journalNotes: string | null;
  tags: string[];
  createdAt: string;
};

export type SigilveinCastingBackground = {
  id: string;
  slug: string;
  name: string;
  type: "built-in" | "user-upload" | "solid" | "asset";
  imageUrl?: string;
  color?: string;
  overlayClass?: string;
  credit?: string;
  isDefault?: boolean;
};

export type SigilveinCastVisualState =
  | "idle"
  | "casting"
  | "scattered"
  | "sorting"
  | "sorted"
  | "result";

export const SIGILVEIN_MOTTO =
  "The glyph is not the command. The signal is not the cage. The vein returns what is buried.";

export const SIGILVEIN_DISCLAIMER =
  "SIGILVEIN is a symbolic reflection tool for journaling, creativity, and entertainment. It does not provide guaranteed predictions, diagnosis, or professional advice. Your agency remains central.";

export const SIGILVEIN_SETTINGS_KEY = "sigilvein-settings-v5";

export const SIGILVEIN_ASSET_BASE = "/assets/arcane-tools/sigilvein/runes";
