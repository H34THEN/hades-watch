export type OracleArcana = "major" | "minor";
export type OracleSuit = "wands" | "cups" | "swords" | "pentacles";

export type OracleDeckCard = {
  slug: string;
  order: number;
  standardName: string;
  oracleTitle: string;
  arcana: OracleArcana;
  suit?: OracleSuit;
  number?: string;
  element?: string;
  keywords: string[];
  signal: string;
  uprightMeaning: string;
  reversedMeaning: string;
  reflectionPrompt: string;
  renderNote: string;
};

export type OracleReversalMode = "off" | "on" | "optional";

export type OracleRenderMode = "terminal" | "shrine" | "dossier" | "journal";

export type OracleSpreadPosition = {
  id: string;
  title: string;
  description: string;
};

export type OracleSpreadDefinition = {
  slug: string;
  title: string;
  description: string;
  cardCount: number;
  positions: OracleSpreadPosition[];
  sortOrder: number;
};

export type DrawnOracleCard = {
  cardSlug: string;
  positionId: string;
  positionSlug?: string;
  positionTitle: string;
  positionDescription: string;
  orientation?: "upright" | "reversed";
  reversed: boolean;
  drawnAt?: string;
};

export type OracleReadingPayload = {
  deckSlug: string;
  spreadSlug: string;
  spreadTitle: string;
  question?: string;
  reversalMode: OracleReversalMode;
  renderMode: OracleRenderMode;
  cards: DrawnOracleCard[];
  generatedAt: string;
};

export type Orvcl3UserSettings = {
  reversalDefault: OracleReversalMode;
  renderMode: OracleRenderMode;
  saveByDefault: boolean;
  cardAnimation: "off" | "subtle" | "standard";
  safetyReminder: "always" | "compact";
};

export const ORVCL3_SETTINGS_KEY = "0rvcl3-settings-v1";

export const ORVCL3_MOTTO =
  "The card is not the command. The signal is not the cage. The oracle returns the question.";

export const ORVCL3_DISCLAIMER =
  "0RVCL3 is a symbolic reflection tool for journaling, creativity, and entertainment. It does not provide guaranteed predictions, diagnosis, or professional advice. Your agency remains central.";
