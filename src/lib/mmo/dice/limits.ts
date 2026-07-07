import {
  DICE_DAILY_EDICTS_CAP,
  DICE_DAILY_PLAYS_PER_MODE,
  type DiceMode,
} from "@/lib/mmo/dice/types";
import { prisma } from "@/lib/prisma";

export function diceLocalDateKey(): string {
  return new Date().toLocaleDateString("en-CA");
}

export async function getOrCreateDailyLimit(userId: string, mode: DiceMode, localDate = diceLocalDateKey()) {
  return prisma.diceDailyLimit.upsert({
    where: { userId_localDate_mode: { userId, localDate, mode } },
    create: { userId, localDate, mode },
    update: {},
  });
}

export async function getDailyLimitSummary(userId: string, localDate = diceLocalDateKey()) {
  const modes: DiceMode[] = ["fates", "cerberus", "daily"];
  const rows = await prisma.diceDailyLimit.findMany({
    where: { userId, localDate, mode: { in: modes } },
  });
  const byMode = Object.fromEntries(rows.map((r) => [r.mode, r]));

  const totalWon = rows.reduce((s, r) => s + r.edictsWonSilver, 0);
  const totalLost = rows.reduce((s, r) => s + r.edictsLostSilver, 0);

  return {
    fatesRemaining: Math.max(0, DICE_DAILY_PLAYS_PER_MODE - (byMode.fates?.rewardedPlays ?? 0)),
    cerberusRemaining: Math.max(0, DICE_DAILY_PLAYS_PER_MODE - (byMode.cerberus?.rewardedPlays ?? 0)),
    dailyComplete: (byMode.daily?.rewardedPlays ?? 0) >= 1,
    edictsWonToday: totalWon,
    edictsLostToday: totalLost,
    capReached: totalWon >= DICE_DAILY_EDICTS_CAP || totalLost >= DICE_DAILY_EDICTS_CAP,
  };
}

export type LimitCheckResult =
  | { ok: true }
  | { ok: false; error: string; healthyMessage?: string };

export async function assertCanPlayRewardedMode(
  userId: string,
  mode: "fates" | "cerberus",
  stakeSilver: number,
  balanceSilver: number,
): Promise<LimitCheckResult> {
  if (stakeSilver < 100 || stakeSilver > 1000) {
    return { ok: false, error: "Stake must be between 100 and 1000 Silver Edicts." };
  }
  if (balanceSilver < stakeSilver) {
    return { ok: false, error: "Insufficient Edicts for this stake." };
  }

  const summary = await getDailyLimitSummary(userId);
  if (summary.capReached) {
    return {
      ok: false,
      error: "Daily Edict cap reached for today.",
      healthyMessage: "The ledger closes before the hand gets hungry. Practice at the table remains open.",
    };
  }

  const remaining = mode === "fates" ? summary.fatesRemaining : summary.cerberusRemaining;
  if (remaining <= 0) {
    return {
      ok: false,
      error: "No rewarded plays remaining today for this mode.",
      healthyMessage: "The Fates respect a player who leaves the table. Return tomorrow without shame.",
    };
  }

  return { ok: true };
}

export async function recordDailyLimitDelta(
  tx: Pick<typeof prisma, "diceDailyLimit">,
  userId: string,
  mode: DiceMode,
  edictDelta: number,
  localDate = diceLocalDateKey(),
) {
  const won = edictDelta > 0 ? edictDelta : 0;
  const lost = edictDelta < 0 ? Math.abs(edictDelta) : 0;

  await tx.diceDailyLimit.upsert({
    where: { userId_localDate_mode: { userId, localDate, mode } },
    create: {
      userId,
      localDate,
      mode,
      rewardedPlays: 1,
      edictsWonSilver: won,
      edictsLostSilver: lost,
    },
    update: {
      rewardedPlays: { increment: 1 },
      edictsWonSilver: { increment: won },
      edictsLostSilver: { increment: lost },
    },
  });
}
