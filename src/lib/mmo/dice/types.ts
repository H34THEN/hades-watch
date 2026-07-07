export type DiceMode = "fates" | "cerberus" | "practice" | "daily" | "charon" | "high-omen";

export type DiceRollResult = {
  playerRolls: number[];
  opponentRolls?: number[];
  gateRolls?: number[];
  result: string;
  resultLabel: string;
  resultSummary: string;
  edictDeltaSilver: number;
  badgeProgress?: Record<string, number>;
  itemRewards?: string[];
  badgeUnlocks?: string[];
};

export type DiceWalletSummary = {
  silverEdicts: number;
  goldEdicts: number;
  remainingSilverEdicts: number;
  fateThreads: number;
  gateTokens: number;
  riverObols: number;
  omenMarks: number;
  limits: {
    fatesRemaining: number;
    cerberusRemaining: number;
    dailyComplete: boolean;
    edictsWonToday: number;
    edictsLostToday: number;
    capReached: boolean;
  };
};

export type DiceSessionRow = {
  id: string;
  mode: string;
  opponent: string;
  stakeSilver: number;
  playerRolls: number[];
  opponentRolls?: number[];
  result: string;
  resultLabel: string;
  resultSummary: string | null;
  edictDeltaSilver: number;
  createdAt: Date;
};

export const DICE_STAKE_PRESETS = [100, 300, 500, 1000] as const;
export const DICE_MIN_STAKE = 100;
export const DICE_MAX_STAKE = 1000;
export const DICE_DAILY_PLAYS_PER_MODE = 10;
export const DICE_DAILY_EDICTS_CAP = 5000;
export const DICE_DAILY_PARTICIPATION_SILVER = 25;
export const DICE_DAILY_SUCCESS_SILVER = 75;
