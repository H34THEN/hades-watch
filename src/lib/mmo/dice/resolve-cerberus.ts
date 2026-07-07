import type { DiceRollResult } from "@/lib/mmo/dice/types";
import { roll3d6 } from "@/lib/mmo/dice/roll";

const HEADS = ["Ash Head", "Bone Head", "Starved Head"] as const;

type HeadOutcome = "pass" | "bargain" | "denied";

function compareHead(playerDie: number, gate: number): HeadOutcome {
  if (playerDie > gate) return "pass";
  if (playerDie === gate) return "bargain";
  return "denied";
}

export function resolveCerberusThrow(
  stakeSilver: number,
  playerRolls?: number[],
  gateRolls?: number[],
): DiceRollResult & { headDetails: { head: string; gate: number; playerDie: number; outcome: HeadOutcome }[] } {
  const player = playerRolls ?? roll3d6();
  const gates = gateRolls ?? roll3d6();

  const headDetails = HEADS.map((head, i) => ({
    head,
    gate: gates[i]!,
    playerDie: player[i]!,
    outcome: compareHead(player[i]!, gates[i]!),
  }));

  const passes = headDetails.filter((h) => h.outcome === "pass").length;
  const bargains = headDetails.filter((h) => h.outcome === "bargain").length;

  let result = "gate-denied";
  let resultLabel = "Gate Denied";
  let edictDelta = -stakeSilver;
  let summary = `Cerberus counts: ${headDetails.map((h) => `${h.head} gate ${h.gate} vs your ${h.playerDie} (${h.outcome})`).join("; ")}. All three heads hold. -${stakeSilver} Silver Edicts.`;

  if (passes === 3) {
    result = "three-heads-bow";
    resultLabel = "Three Heads Bow";
    edictDelta = stakeSilver * 2;
    summary = `All three gates pass. Cerberus does not cheat — he does not need to, but today he yields. +${edictDelta} Silver Edicts. Good dog. Bad odds.`;
  } else if (passes === 2) {
    result = "gate-passed";
    resultLabel = "Gate Passed";
    edictDelta = stakeSilver;
    summary = `Two of three gates pass${bargains ? " with a bargain at the middle" : ""}. The collar sparks, then opens. +${stakeSilver} Silver Edicts.`;
  } else if (passes === 1) {
    result = "bone-toll-paid";
    resultLabel = "Bone Toll Paid";
    edictDelta = -Math.floor(stakeSilver / 2);
    summary = `One gate only. Bone toll: half stake. -${edictDelta} Silver Edicts. Cerberus will remember you tomorrow.`;
  }

  const badgeProgress: Record<string, number> = { "gates-tested": 1 };
  if (passes >= 1) badgeProgress["gate-touched"] = 1;
  if (passes === 3) badgeProgress["three-heads"] = 1;
  if (headDetails[2]?.outcome === "pass") badgeProgress["third-head"] = 1;

  return {
    playerRolls: player,
    opponentRolls: gates,
    gateRolls: gates,
    result,
    resultLabel,
    resultSummary: summary,
    edictDeltaSilver: edictDelta,
    badgeProgress,
    headDetails,
  };
}

export function describeCerberusHeads(
  headDetails: { head: string; gate: number; playerDie: number; outcome: HeadOutcome }[],
): string {
  return headDetails
    .map((h) => `${h.head}: gate ${h.gate}, you rolled ${h.playerDie} — ${h.outcome}`)
    .join(" · ");
}
