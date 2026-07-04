"use client";

import Link from "next/link";
import type { CompletionFeedback } from "@/lib/rewards/reward-grant-types";
import { RewardChip } from "@/components/rewards/RewardChip";
import styles from "@/components/rewards/rewards.module.css";

interface CompletionHudProps {
  feedback: CompletionFeedback;
  title?: string;
  lines?: string[];
  returnHref?: string;
  returnLabel?: string;
}

export function CompletionHud({
  feedback,
  title = "Signal Recorded",
  lines,
  returnHref,
  returnLabel,
}: CompletionHudProps) {
  if (!feedback.signalRecorded) return null;

  const granted = feedback.rewards.filter((r) => r.status === "GRANTED");
  const pending = feedback.rewards.filter((r) => r.status === "PENDING_REVIEW");
  const statusLines =
    lines ??
    [
      feedback.fieldLogCreated ? "Field Log created." : null,
      granted.length > 0 ? "Reward unlocked." : "Reward hook triggered.",
      feedback.pendingReview || pending.length > 0 ? "Reward pending review." : null,
    ].filter(Boolean);

  return (
    <div className={`${styles.completionHud} ${styles.completionHudPulse}`} role="status">
      <p className={styles.completionHudTitle}>{title}</p>
      {statusLines.map((line) => (
        <p key={line} className={styles.completionHudLine}>
          {line}
        </p>
      ))}

      {feedback.rewards.length > 0 ? (
        <div className={styles.fieldLogRewards}>
          {feedback.rewards.map((r) => (
            <RewardChip key={r.id} title={r.title} status={r.status} compact />
          ))}
        </div>
      ) : null}

      <div className={styles.completionHudLinks}>
        <Link href="/mmo/field-log" className={styles.completionHudLink}>
          View Field Log →
        </Link>
        <Link href="/profile/dossier/history" className={styles.completionHudLink}>
          View Dossier History →
        </Link>
        <Link href="/profile/world" className={styles.completionHudLink}>
          Open Profile World →
        </Link>
        {returnHref ? (
          <Link href={returnHref} className={styles.completionHudLink}>
            {returnLabel ?? "Return →"}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
