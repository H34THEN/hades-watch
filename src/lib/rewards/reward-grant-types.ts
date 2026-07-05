import type { RewardGrantStatus, RewardMappingRewardType } from "@/generated/prisma/client";

export type PlayerTraceKind =
  | "mission"
  | "dead_drop"
  | "field_log"
  | "reward"
  | "daily_signal"
  | "faction_call"
  | "public_works"
  | "forum_quest"
  | "guild_project";

export type PlayerTraceFilter =
  | "all"
  | "missions"
  | "dead_drops"
  | "rewards"
  | "daily_signals"
  | "faction_calls"
  | "public_works"
  | "forum_quests"
  | "guild_projects"
  | "pending"
  | "approved"
  | "needs_revision"
  | "rejected";

export interface RewardGrantSummary {
  id: string;
  rewardSlug: string;
  rewardType: RewardMappingRewardType | string;
  title: string;
  status: RewardGrantStatus;
  visualLabel?: string | null;
}

export interface CompletionFeedback {
  signalRecorded: boolean;
  fieldLogCreated: boolean;
  rewards: RewardGrantSummary[];
  pendingReview: boolean;
}

export interface PlayerTraceItem {
  id: string;
  kind: PlayerTraceKind;
  title: string;
  status: string;
  summary: string;
  occurredAt: Date;
  sourceHref?: string;
  visibility?: string;
  rewards?: RewardGrantSummary[];
}

export function emptyCompletionFeedback(pendingReview = false): CompletionFeedback {
  return {
    signalRecorded: false,
    fieldLogCreated: false,
    rewards: [],
    pendingReview,
  };
}

export function buildCompletionFeedback(input: {
  fieldLogCreated?: boolean;
  rewards?: RewardGrantSummary[];
  pendingReview?: boolean;
}): CompletionFeedback {
  const rewards = input.rewards ?? [];
  const pendingReview = input.pendingReview ?? rewards.some((r) => r.status === "PENDING_REVIEW");
  return {
    signalRecorded: true,
    fieldLogCreated: input.fieldLogCreated ?? true,
    rewards,
    pendingReview,
  };
}

export function filterPlayerTrace(items: PlayerTraceItem[], filter: PlayerTraceFilter): PlayerTraceItem[] {
  if (filter === "all") return items;
  if (filter === "missions") return items.filter((i) => i.kind === "mission");
  if (filter === "dead_drops") return items.filter((i) => i.kind === "dead_drop");
  if (filter === "rewards") return items.filter((i) => i.kind === "reward");
  if (filter === "daily_signals") return items.filter((i) => i.kind === "daily_signal");
  if (filter === "faction_calls") return items.filter((i) => i.kind === "faction_call");
  if (filter === "public_works") return items.filter((i) => i.kind === "public_works");
  if (filter === "forum_quests") return items.filter((i) => i.kind === "forum_quest");
  if (filter === "guild_projects") return items.filter((i) => i.kind === "guild_project");
  if (filter === "pending") return items.filter((i) => i.status === "pending" || i.status === "pending_review");
  if (filter === "approved") return items.filter((i) => i.status === "approved" || i.status === "granted");
  if (filter === "needs_revision") return items.filter((i) => i.status === "needs_revision");
  if (filter === "rejected") return items.filter((i) => i.status === "rejected");
  return items;
}
