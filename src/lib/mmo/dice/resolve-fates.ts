import type { DiceRollResult } from "@/lib/mmo/dice/types";
import { formatDice, hasDoubles, isStraight, isTriple, roll3d6, sumDice } from "@/lib/mmo/dice/roll";

export function resolveFatesThrow(stakeSilver: number, playerRolls?: number[], fateRolls?: number[]): DiceRollResult {
  const player = playerRolls ?? roll3d6();
  const opponent = fateRolls ?? roll3d6();
  const playerSum = sumDice(player);
  const fateSum = sumDice(opponent);
  const playerTriple = isTriple(player);
  const fateTriple = isTriple(opponent);
  const playerStraight = isStraight(player);
  const fateStraight = isStraight(opponent);
  const doubles = hasDoubles(player) || hasDoubles(opponent);

  let result = "cut-thread";
  let resultLabel = "Cut Thread";
  let edictDelta = -stakeSilver;
  let summary = `Your bones: ${formatDice(player)} (${playerSum}). The Fates: ${formatDice(opponent)} (${fateSum}). The thread cuts clean. Nothing real is lost.`;

  if (playerTriple && !fateTriple) {
    result = "triple-fate";
    resultLabel = "Triple Fate";
    edictDelta = Math.min(stakeSilver * 2, stakeSilver * 2);
    summary = `Triple ${player[0]}s against the Fates. Clotho spins. Lachesis measures. Atropos waits — but the thread bends in your favor. +${edictDelta} Silver Edicts.`;
  } else if (fateTriple && !playerTriple) {
    result = "red-shear";
    resultLabel = "Red Shear";
    edictDelta = -stakeSilver;
    summary = `The Fates answer with triple ${opponent[0]}s. The red shear falls. -${stakeSilver} Silver Edicts. The dice are a game mechanic, not prophecy.`;
  } else if (playerTriple && fateTriple) {
    if (player[0]! > opponent[0]!) {
      result = "triple-fate";
      resultLabel = "Triple Fate";
      edictDelta = stakeSilver * 2;
      summary = `Both tables throw triples — yours are higher. Golden measure in bone. +${edictDelta} Silver Edicts.`;
    } else if (player[0]! < opponent[0]!) {
      result = "red-shear";
      resultLabel = "Red Shear";
      edictDelta = -stakeSilver;
      summary = `Mirrored triples, but the Fates hold the higher mark. -${stakeSilver} Silver Edicts.`;
    } else {
      result = "thread-knot";
      resultLabel = "Thread Knot";
      edictDelta = 0;
      summary = `Matched triples tie the loom. Thread Knot — no Edict movement. Sit with the field.`;
    }
  } else if (playerStraight && !fateStraight) {
    result = "golden-measure";
    resultLabel = "Golden Measure";
    edictDelta = stakeSilver * 2;
    summary = `A straight ${formatDice(player)} opens the vein. Golden Measure. +${edictDelta} Silver Edicts.`;
  } else if (fateStraight && !playerStraight) {
    result = "red-shear";
    resultLabel = "Red Shear";
    edictDelta = -stakeSilver;
    summary = `The Fates lay a straight ${formatDice(opponent)}. The measure turns against you. -${stakeSilver} Silver Edicts.`;
  } else if (playerSum > fateSum) {
    result = "clean-thread";
    resultLabel = "Clean Thread";
    edictDelta = stakeSilver;
    summary = `Higher total (${playerSum} over ${fateSum}). The thread holds. +${stakeSilver} Silver Edicts.`;
  } else if (playerSum < fateSum) {
    if (fateSum - playerSum === 1) {
      result = "measured-mercy";
      resultLabel = "Measured Mercy";
      edictDelta = 0;
      summary = `Close loss by one pip (${playerSum} vs ${fateSum}). Measured Mercy — the ledger stays still. Enough is a kind of victory.`;
    } else {
      result = "cut-thread";
      resultLabel = "Cut Thread";
      edictDelta = -stakeSilver;
      summary = `Lower total (${playerSum} vs ${fateSum}). Cut Thread. -${stakeSilver} Silver Edicts. Return when ready.`;
    }
  } else {
    result = "thread-knot";
    resultLabel = "Thread Knot";
    edictDelta = 0;
    summary = `Exact tie at ${playerSum}. Thread Knot — neither side claims the thread today.`;
  }

  const badgeProgress: Record<string, number> = {};
  if (doubles) badgeProgress["thread-tension"] = 1;
  if (result === "thread-knot") badgeProgress["knot-seen"] = 1;
  if (edictDelta > 0) badgeProgress["fates-win"] = 1;

  return {
    playerRolls: player,
    opponentRolls: opponent,
    result,
    resultLabel,
    resultSummary: summary,
    edictDeltaSilver: edictDelta,
    badgeProgress,
  };
}
