export const DICE_SAFETY_COPY = {
  headline: "Fictional in-world currency only.",
  body: "Dice Against the Fates is a fictional Hades Watch mini-game using Edicts only. It is not real gambling, does not award real money, and has no cash-out value.",
  edicts: "Edicts, items, badges, and titles earned here are Hades Watch in-game rewards only.",
  notProphecy: "The dice do not predict your future. They are a game mechanic.",
  breaks: "Take breaks. The Fates will still be here tomorrow.",
  stake: "Fictional Edicts only. No cash value.",
} as const;

export const DICE_HEALTHY_MESSAGES = [
  "The ledger closes before the hand gets hungry.",
  "The Fates respect a player who leaves the table.",
  "Cerberus will remember you tomorrow.",
  "Enough is a kind of victory.",
  "No thread owns you.",
  "Return tomorrow without shame.",
] as const;

export function pickHealthyMessage(seed: number): string {
  return DICE_HEALTHY_MESSAGES[Math.abs(seed) % DICE_HEALTHY_MESSAGES.length]!;
}
