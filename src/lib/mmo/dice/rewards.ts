import { grantBadgeBySlug, grantLootBySlug } from "@/lib/mmo/text-mmo-rewards";

export const DICE_BADGE_SLUGS = {
  firstThrow: "dice-first-throw",
  learnedBones: "dice-learned-the-bones",
  firstGold: "dice-first-gold",
  firstThreadCast: "dice-first-thread-cast",
  fateTouched: "dice-fate-touched",
  knotbreaker: "dice-knotbreaker",
  tripleFate: "dice-triple-fate",
  threadCutter: "dice-thread-cutter",
  gateTouched: "dice-gate-toucher",
  threeHeadsBow: "dice-three-heads-bow",
  barkproof: "dice-barkproof",
  goodDogBadOdds: "dice-good-dog-bad-odds",
  thirdHeadBlinked: "dice-third-head-blinked",
  firstDailyThread: "dice-first-daily-thread",
  sevenThreads: "dice-seven-threads-returned",
  measuredHand: "dice-measured-hand",
  gentleReturn: "dice-gentle-return",
  noStreakShame: "dice-no-streak-shame",
} as const;

export const DICE_LOOT_SLUGS = [
  "threadbare-coin",
  "gate-scratched-dice",
  "red-thread-knot",
  "wet-obol",
  "bowl-of-underworld-kibble",
  "atropos-unused-shear",
  "lantern-on-the-water",
  "three-headed-coin",
  "omen-glass-shard",
  "bone-dice-no-prediction",
] as const;

export async function processDiceBadgeUnlocks(
  userId: string,
  mode: "fates" | "cerberus" | "daily" | "practice",
  result: {
    result: string;
    edictDeltaSilver: number;
    badgeProgress?: Record<string, number>;
  },
  sessionId: string,
): Promise<string[]> {
  const unlocked: string[] = [];
  const tryGrant = async (slug: string) => {
    const ok = await grantBadgeBySlug(userId, slug, sessionId);
    if (ok) unlocked.push(slug);
  };

  await tryGrant(DICE_BADGE_SLUGS.firstThrow);

  if (mode === "practice") {
    await tryGrant(DICE_BADGE_SLUGS.learnedBones);
    return unlocked;
  }

  if (result.edictDeltaSilver >= 100) await tryGrant(DICE_BADGE_SLUGS.firstGold);

  if (mode === "fates") {
    await tryGrant(DICE_BADGE_SLUGS.firstThreadCast);
    if (result.edictDeltaSilver > 0) await tryGrant(DICE_BADGE_SLUGS.fateTouched);
    if (result.result === "thread-knot") await tryGrant(DICE_BADGE_SLUGS.knotbreaker);
    if (result.result === "triple-fate") await tryGrant(DICE_BADGE_SLUGS.tripleFate);
    if (result.edictDeltaSilver > 0 && result.result === "clean-thread") {
      await tryGrant(DICE_BADGE_SLUGS.threadCutter);
    }
    if (result.result === "measured-mercy") await tryGrant(DICE_BADGE_SLUGS.measuredHand);
  }

  if (mode === "cerberus") {
    await tryGrant(DICE_BADGE_SLUGS.gateTouched);
    if (result.result === "three-heads-bow") await tryGrant(DICE_BADGE_SLUGS.threeHeadsBow);
    if (result.result === "gate-passed") await tryGrant(DICE_BADGE_SLUGS.goodDogBadOdds);
    if (result.result !== "gate-denied") await tryGrant(DICE_BADGE_SLUGS.barkproof);
    if (result.badgeProgress?.["third-head"]) await tryGrant(DICE_BADGE_SLUGS.thirdHeadBlinked);
  }

  if (mode === "daily") {
    await tryGrant(DICE_BADGE_SLUGS.firstDailyThread);
    await tryGrant(DICE_BADGE_SLUGS.gentleReturn);
    await tryGrant(DICE_BADGE_SLUGS.noStreakShame);
  }

  return unlocked;
}

export async function maybeGrantDiceLoot(
  userId: string,
  mode: string,
  resultLabel: string,
  sessionId: string,
): Promise<string[]> {
  const granted: string[] = [];
  if (resultLabel.includes("Triple") || resultLabel.includes("Three Heads")) {
    const ok = await grantLootBySlug(userId, "three-headed-coin", "dice_game", sessionId);
    if (ok) granted.push("three-headed-coin");
  }
  if (mode === "cerberus") {
    const ok = await grantLootBySlug(userId, "gate-scratched-dice", "dice_game", sessionId);
    if (ok) granted.push("gate-scratched-dice");
  }
  if (mode === "fates" && resultLabel.includes("Thread Knot")) {
    const ok = await grantLootBySlug(userId, "red-thread-knot", "dice_game", sessionId);
    if (ok) granted.push("red-thread-knot");
  }
  return granted;
}
