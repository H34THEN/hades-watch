"use client";

import type { RewardGrantStatus } from "@/generated/prisma/client";
import styles from "@/components/rewards/rewards.module.css";

interface RewardChipProps {
  title: string;
  status: RewardGrantStatus | string;
  compact?: boolean;
}

function statusLabel(status: string): string {
  switch (status) {
    case "GRANTED":
    case "granted":
      return "Granted";
    case "PENDING_REVIEW":
    case "pending_review":
      return "Pending review";
    case "DEFERRED":
    case "deferred":
      return "Deferred";
    case "DUPLICATE_SKIPPED":
    case "duplicate_skipped":
      return "Already earned";
    case "REVOKED":
    case "revoked":
      return "Revoked";
    default:
      return status.replace(/_/g, " ");
  }
}

export function RewardChip({ title, status, compact = false }: RewardChipProps) {
  const normalized = status.toUpperCase();
  const className =
    normalized === "GRANTED"
      ? styles.chipGranted
      : normalized === "PENDING_REVIEW"
        ? styles.chipPending
        : normalized === "DUPLICATE_SKIPPED"
          ? styles.chipDuplicate
          : styles.chipDefault;

  return (
    <span className={`${styles.rewardChip} ${className} ${compact ? styles.rewardChipCompact : ""}`}>
      <span className={styles.rewardChipTitle}>{title}</span>
      <span className={styles.rewardChipStatus}>{statusLabel(String(status))}</span>
    </span>
  );
}
