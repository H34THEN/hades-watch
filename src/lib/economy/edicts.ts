export const SILVER_PER_GOLD = 100;
export const DEFAULT_STARTING_SILVER = 10_000;

export type EdictDisplay = {
  totalSilverEdicts: number;
  goldEdicts: number;
  silverEdicts: number;
  label: string;
  compactLabel: string;
};

export function splitEdicts(totalSilver: number): { gold: number; silver: number } {
  const safe = Math.max(0, Math.floor(totalSilver));
  return {
    gold: Math.floor(safe / SILVER_PER_GOLD),
    silver: safe % SILVER_PER_GOLD,
  };
}

export function formatEdicts(totalSilver: number): string {
  const { gold, silver } = splitEdicts(totalSilver);
  if (gold > 0 && silver > 0) return `${gold} Gold Edicts, ${silver} Silver Edicts`;
  if (gold > 0) return `${gold} Gold Edict${gold === 1 ? "" : "s"}`;
  return `${silver} Silver Edict${silver === 1 ? "" : "s"}`;
}

export function formatEdictsCompact(totalSilver: number): string {
  const { gold, silver } = splitEdicts(totalSilver);
  if (gold > 0 && silver > 0) return `${gold}g ${silver}s Edicts`;
  if (gold > 0) return `${gold}g Edicts`;
  return `${silver}s Edicts`;
}

export function toEdictDisplay(totalSilver: number): EdictDisplay {
  const { gold, silver } = splitEdicts(totalSilver);
  return {
    totalSilverEdicts: Math.max(0, Math.floor(totalSilver)),
    goldEdicts: gold,
    silverEdicts: silver,
    label: formatEdicts(totalSilver),
    compactLabel: formatEdictsCompact(totalSilver),
  };
}

export function goldToSilver(gold: number): number {
  return Math.max(0, Math.floor(gold)) * SILVER_PER_GOLD;
}

export function parseEdictGrantAmount(input: string): number | null {
  const trimmed = input.trim().toLowerCase();
  const goldMatch = trimmed.match(/^(\d+)\s*g(?:old)?$/);
  if (goldMatch) return goldToSilver(Number(goldMatch[1]));
  const silverMatch = trimmed.match(/^(\d+)\s*s(?:ilver)?$/);
  if (silverMatch) return Number(silverMatch[1]);
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  return null;
}
