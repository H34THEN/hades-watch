export type ArchivistFeedStatus =
  | "pending"
  | "needs_review"
  | "flagged"
  | "approved"
  | "rejected"
  | "completed";

export type ArchivistFeedPriority = "low" | "normal" | "high" | "urgent";

export type ArchivistQuickActionType =
  | "approve"
  | "reject"
  | "request_revision"
  | "mark_safe"
  | "hide"
  | "feature"
  | "grant_reward"
  | "revoke_reward"
  | "mark_deferred"
  | "archive"
  | "open";

export interface ArchivistQuickAction {
  action: ArchivistQuickActionType;
  label: string;
  requiresNote?: boolean;
  dangerous?: boolean;
  enabled?: boolean;
  disabledReason?: string;
}

export interface ArchivistActionFeedItem {
  id: string;
  sourceType: string;
  sourceId: string;
  title: string;
  summary: string;
  safePreview?: string;
  status: ArchivistFeedStatus;
  priority: ArchivistFeedPriority;
  category: string;
  createdAt: Date;
  actorName?: string;
  targetUrl?: string;
  metadata?: Record<string, unknown>;
  actions: ArchivistQuickAction[];
}

export interface ArchivistFeedStats {
  total: number;
  urgent: number;
  highPriority: number;
  netNeighbors: number;
  archive: number;
  mmoDeadDrops: number;
  missionSubmissions: number;
  pendingRewards: number;
  handledToday: number;
  moderation: number;
  community: number;
  media: number;
  other: number;
}

export interface ArchivistHandledAction {
  id: string;
  actionType: string;
  sourceType: string;
  sourceId: string | null;
  title: string;
  actorName: string;
  createdAt: Date;
  newStatus?: string;
}

export interface ArchivistActionResult {
  ok: boolean;
  sourceType: string;
  sourceId: string;
  action: string;
  title: string;
  message: string;
  newStatus?: string;
  rewardStatus?: string;
  fieldLogCreated?: boolean;
  stale?: boolean;
}

export function archivistFeedItemKey(sourceType: string, sourceId: string): string {
  return `${sourceType}:${sourceId}`;
}
