"use client";

import Link from "next/link";
import type { CompletionFeedback } from "@/lib/rewards/reward-grant-types";
import { RewardChip } from "@/components/rewards/RewardChip";
import styles from "@/components/rewards/rewards.module.css";

interface CompletionHudProps {
  feedback: CompletionFeedback;
  returnHref?: string;
  returnLabel?: string;
}

export function CompletionHud({ feedback, returnHref, returnLabel }: CompletionHudProps) {
  if (!feedback.signalRecorded) return null;

  const granted = feedback.rewards.filter((r) => r.status === "GRANTED");
  const pending = feedback.rewards.filter((r) => r.status === "PENDING_REVIEW");

  return (
    <div className={`${styles.completionHud} ${styles.completionHudPulse}`} role="status">
      <p className={styles.completionHudTitle}>Signal Recorded</p>
      {feedback.fieldLogCreated ? (
        <p className={styles.completionHudLine}>Field Log created.</p>
      ) : null}
      <p className={styles.completionHudLine}>Reward hook triggered.</p>
      {granted.length > 0 ? (
        <p className={styles.completionHudLine}>Reward unlocked.</p>
      ) : null}
      {feedback.pendingReview || pending.length > 0 ? (
        <p className={styles.completionHudLine}>Reward pending review.</p>
      ) : null}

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
        <Link href="/profile/world" className={styles.completionHudLink}>
          View Profile World →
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
