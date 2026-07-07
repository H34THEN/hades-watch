"use server";

import { DEFAULT_STARTING_SILVER, splitEdicts } from "@/lib/economy/edicts";
import { ensureUserWallet, getUserWallet } from "@/lib/economy/wallet";
import {
  assertCanPlayRewardedMode,
  diceLocalDateKey,
  getDailyLimitSummary,
  recordDailyLimitDelta,
} from "@/lib/mmo/dice/limits";
import { maybeGrantDiceLoot, processDiceBadgeUnlocks } from "@/lib/mmo/dice/rewards";
import { resolveCerberusThrow } from "@/lib/mmo/dice/resolve-cerberus";
import { resolveFatesThrow } from "@/lib/mmo/dice/resolve-fates";
import { roll3d6, seededRoll3d6, sumDice } from "@/lib/mmo/dice/roll";
import {
  DICE_DAILY_PARTICIPATION_SILVER,
  DICE_DAILY_SUCCESS_SILVER,
  type DiceWalletSummary,
} from "@/lib/mmo/dice/types";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/session";

export async function getDiceWalletSummary(userId: string): Promise<DiceWalletSummary> {
  const [wallet, limits] = await Promise.all([
    ensureUserWallet(userId),
    getDailyLimitSummary(userId),
  ]);
  const split = splitEdicts(wallet.silverEdicts);
  return {
    silverEdicts: wallet.silverEdicts,
    goldEdicts: split.gold,
    remainingSilverEdicts: split.silver,
    fateThreads: wallet.fateThreads,
    gateTokens: wallet.gateTokens,
    riverObols: wallet.riverObols,
    omenMarks: wallet.omenMarks,
    limits,
  };
}

export async function getDiceLedger(userId: string, modeFilter?: string, limit = 50) {
  return prisma.diceGameSession.findMany({
    where: {
      userId,
      ...(modeFilter && modeFilter !== "all" ? { mode: modeFilter } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string; healthyMessage?: string };

async function persistDiceSession(input: {
  userId: string;
  mode: string;
  opponent: string;
  stakeSilver: number;
  playerRolls: number[];
  opponentRolls?: number[];
  result: string;
  resultLabel: string;
  resultSummary: string;
  edictDeltaSilver: number;
  idempotencyKey?: string;
  badgeUnlocks?: string[];
  itemRewards?: string[];
  badgeProgress?: Record<string, number>;
  skipWallet?: boolean;
}) {
  const existing = input.idempotencyKey
    ? await prisma.diceGameSession.findUnique({
        where: { userId_idempotencyKey: { userId: input.userId, idempotencyKey: input.idempotencyKey } },
      })
    : null;
  if (existing) {
    return { session: existing, wallet: await getUserWallet(input.userId), duplicate: true };
  }

  return prisma.$transaction(async (tx) => {
    let wallet = await tx.userWallet.upsert({
      where: { userId: input.userId },
      create: { userId: input.userId, silverEdicts: DEFAULT_STARTING_SILVER },
      update: {},
    });

    if (!input.skipWallet && input.edictDeltaSilver !== 0) {
      wallet = await tx.userWallet.update({
        where: { userId: input.userId },
        data: { silverEdicts: Math.max(0, wallet.silverEdicts + input.edictDeltaSilver) },
      });
    }

    if (!input.skipWallet && input.mode !== "practice") {
      await recordDailyLimitDelta(tx, input.userId, input.mode as "fates" | "cerberus" | "daily", input.edictDeltaSilver);
    }

    const session = await tx.diceGameSession.create({
      data: {
        userId: input.userId,
        mode: input.mode,
        opponent: input.opponent,
        stakeSilver: input.stakeSilver,
        playerRollsJson: input.playerRolls,
        opponentRollsJson: input.opponentRolls ?? undefined,
        result: input.result,
        resultLabel: input.resultLabel,
        resultSummary: input.resultSummary,
        edictDeltaSilver: input.edictDeltaSilver,
        idempotencyKey: input.idempotencyKey ?? null,
        rewardsJson: {
          items: input.itemRewards ?? [],
          badges: input.badgeUnlocks ?? [],
        },
        badgeProgressJson: input.badgeProgress ?? {},
      },
    });

    return { session, wallet, duplicate: false };
  });
}

export async function rollFatesAction(input: {
  stakeSilver: number;
  idempotencyKey: string;
}): Promise<
  ActionResult<{
    sessionId: string;
    resultLabel: string;
    resultSummary: string;
    playerRolls: number[];
    opponentRolls: number[];
    edictDeltaSilver: number;
    badgeUnlocks: string[];
    itemRewards: string[];
    wallet: DiceWalletSummary;
  }>
> {
  const user = await requireAuth();
  const wallet = await ensureUserWallet(user.id);
  const limit = await assertCanPlayRewardedMode(user.id, "fates", input.stakeSilver, wallet.silverEdicts);
  if (!limit.ok) return limit;

  const resolved = resolveFatesThrow(input.stakeSilver);
  const cappedDelta =
    resolved.edictDeltaSilver > 0
      ? Math.min(resolved.edictDeltaSilver, 5000)
      : Math.max(resolved.edictDeltaSilver, -5000);

  const { session, duplicate } = await persistDiceSession({
    userId: user.id,
    mode: "fates",
    opponent: "The Fates",
    stakeSilver: input.stakeSilver,
    playerRolls: resolved.playerRolls,
    opponentRolls: resolved.opponentRolls,
    result: resolved.result,
    resultLabel: resolved.resultLabel,
    resultSummary: resolved.resultSummary,
    edictDeltaSilver: cappedDelta,
    idempotencyKey: input.idempotencyKey,
    badgeProgress: resolved.badgeProgress,
  });

  const badgeUnlocks = duplicate
    ? []
    : await processDiceBadgeUnlocks(user.id, "fates", { ...resolved, edictDeltaSilver: cappedDelta }, session.id);
  const itemRewards = duplicate
    ? []
    : await maybeGrantDiceLoot(user.id, "fates", resolved.resultLabel, session.id);

  return {
    ok: true,
    data: {
      sessionId: session.id,
      resultLabel: resolved.resultLabel,
      resultSummary: resolved.resultSummary,
      playerRolls: resolved.playerRolls,
      opponentRolls: resolved.opponentRolls ?? [],
      edictDeltaSilver: duplicate ? 0 : cappedDelta,
      badgeUnlocks,
      itemRewards,
      wallet: await getDiceWalletSummary(user.id),
    },
  };
}

export async function rollCerberusAction(input: {
  stakeSilver: number;
  idempotencyKey: string;
}): Promise<
  ActionResult<{
    sessionId: string;
    resultLabel: string;
    resultSummary: string;
    playerRolls: number[];
    gateRolls: number[];
    headDetails: { head: string; gate: number; playerDie: number; outcome: string }[];
    edictDeltaSilver: number;
    badgeUnlocks: string[];
    itemRewards: string[];
    wallet: DiceWalletSummary;
  }>
> {
  const user = await requireAuth();
  const wallet = await ensureUserWallet(user.id);
  const limit = await assertCanPlayRewardedMode(user.id, "cerberus", input.stakeSilver, wallet.silverEdicts);
  if (!limit.ok) return limit;

  const resolved = resolveCerberusThrow(input.stakeSilver);
  const cappedDelta =
    resolved.edictDeltaSilver > 0
      ? Math.min(resolved.edictDeltaSilver, 5000)
      : Math.max(resolved.edictDeltaSilver, -5000);

  const { session, duplicate } = await persistDiceSession({
    userId: user.id,
    mode: "cerberus",
    opponent: "Cerberus",
    stakeSilver: input.stakeSilver,
    playerRolls: resolved.playerRolls,
    opponentRolls: resolved.gateRolls,
    result: resolved.result,
    resultLabel: resolved.resultLabel,
    resultSummary: resolved.resultSummary,
    edictDeltaSilver: cappedDelta,
    idempotencyKey: input.idempotencyKey,
    badgeProgress: resolved.badgeProgress,
  });

  const badgeUnlocks = duplicate
    ? []
    : await processDiceBadgeUnlocks(user.id, "cerberus", { ...resolved, edictDeltaSilver: cappedDelta }, session.id);
  const itemRewards = duplicate
    ? []
    : await maybeGrantDiceLoot(user.id, "cerberus", resolved.resultLabel, session.id);

  return {
    ok: true,
    data: {
      sessionId: session.id,
      resultLabel: resolved.resultLabel,
      resultSummary: resolved.resultSummary,
      playerRolls: resolved.playerRolls,
      gateRolls: resolved.gateRolls ?? [],
      headDetails: resolved.headDetails,
      edictDeltaSilver: duplicate ? 0 : cappedDelta,
      badgeUnlocks,
      itemRewards,
      wallet: await getDiceWalletSummary(user.id),
    },
  };
}

export async function rollDailyThreadAction(input: { idempotencyKey: string }): Promise<
  ActionResult<{
    sessionId: string;
    playerRolls: number[];
    targetRolls: number[];
    success: boolean;
    edictDeltaSilver: number;
    resultSummary: string;
    wallet: DiceWalletSummary;
  }>
> {
  const user = await requireAuth();
  const localDate = diceLocalDateKey();
  const limits = await getDailyLimitSummary(user.id);
  if (limits.dailyComplete) {
    return {
      ok: false,
      error: "Daily Thread already recorded. Return tomorrow without shame.",
      healthyMessage: "The table will remain.",
    };
  }

  const seed = `${user.id}:${localDate}:dice-against-the-fates:daily-thread`;
  const targetRolls = seededRoll3d6(seed);
  const playerRolls = roll3d6();
  const success = sumDice(playerRolls) >= sumDice(targetRolls);
  const edictDelta = DICE_DAILY_PARTICIPATION_SILVER + (success ? DICE_DAILY_SUCCESS_SILVER : 0);
  const resultSummary = success
    ? `Daily Thread met (${sumDice(playerRolls)} vs ${sumDice(targetRolls)}). Participation and success Edicts granted.`
    : `Daily Thread recorded (${sumDice(playerRolls)} vs ${sumDice(targetRolls)}). Participation Edicts granted — no missed-day shame.`;

  const { session, duplicate } = await persistDiceSession({
    userId: user.id,
    mode: "daily",
    opponent: "Daily Thread",
    stakeSilver: 0,
    playerRolls,
    opponentRolls: targetRolls,
    result: success ? "daily-success" : "daily-participation",
    resultLabel: success ? "Thread Held" : "Thread Marked",
    resultSummary,
    edictDeltaSilver: edictDelta,
    idempotencyKey: input.idempotencyKey,
  });

  if (!duplicate) {
    await processDiceBadgeUnlocks(user.id, "daily", { result: success ? "daily-success" : "daily-participation", edictDeltaSilver: edictDelta }, session.id);
    await prisma.userWallet.update({
      where: { userId: user.id },
      data: { fateThreads: { increment: success ? 1 : 0 } },
    });
  }

  return {
    ok: true,
    data: {
      sessionId: session.id,
      playerRolls,
      targetRolls,
      success,
      edictDeltaSilver: duplicate ? 0 : edictDelta,
      resultSummary,
      wallet: await getDiceWalletSummary(user.id),
    },
  };
}

export async function completePracticeAction(): Promise<
  ActionResult<{ badgeUnlocks: string[]; message: string }>
> {
  const user = await requireAuth();
  const idempotencyKey = `practice-tutorial-${user.id}`;

  const existing = await prisma.diceGameSession.findUnique({
    where: { userId_idempotencyKey: { userId: user.id, idempotencyKey } },
  });
  if (existing) {
    return { ok: true, data: { badgeUnlocks: [], message: "Practice table remains open. No repeatable rewards." } };
  }

  const playerRolls = roll3d6();
  const resolved = resolveFatesThrow(0, playerRolls, roll3d6());

  const session = await prisma.diceGameSession.create({
    data: {
      userId: user.id,
      mode: "practice",
      opponent: "Practice Table",
      stakeSilver: 0,
      playerRollsJson: playerRolls,
      opponentRollsJson: resolved.opponentRolls,
      result: "practice",
      resultLabel: "Learned the Bones",
      resultSummary: "Practice cast complete. No Edicts moved.",
      edictDeltaSilver: 0,
      idempotencyKey,
    },
  });

  const badgeUnlocks = await processDiceBadgeUnlocks(
    user.id,
    "practice",
    { result: "practice", edictDeltaSilver: 0 },
    session.id,
  );

  return {
    ok: true,
    data: {
      badgeUnlocks,
      message: "Practice table open. Learn the bones without stakes.",
    },
  };
}
