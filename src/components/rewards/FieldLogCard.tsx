"use client";

import Link from "next/link";
import type { PlayerTraceItem } from "@/lib/rewards/reward-grant-types";
import { RewardChip } from "@/components/rewards/RewardChip";
import styles from "@/components/rewards/rewards.module.css";

interface FieldLogCardProps {
  item: PlayerTraceItem;
}

function typeLabel(kind: PlayerTraceItem["kind"]): string {
  switch (kind) {
    case "mission":
      return "Mission";
    case "dead_drop":
      return "Dead Drop";
    case "field_log":
      return "Field Log";
    case "reward":
      return "Reward";
    case "daily_signal":
      return "Daily Signal";
    case "faction_call":
      return "Faction Call";
    case "public_works":
      return "Public Works";
    case "forum_quest":
      return "Forum Quest";
    case "guild_project":
      return "Guild Project";
    default:
      return "Signal";
  }
}

export function FieldLogCard({ item }: FieldLogCardProps) {
  return (
    <article className={styles.fieldLogCard}>
      <div className={styles.fieldLogCardHeader}>
        <span className={styles.fieldLogTypeChip}>{typeLabel(item.kind)}</span>
        <span className={styles.fieldLogStatusChip}>{item.status.replace(/_/g, " ")}</span>
        {item.visibility ? (
          <span className={styles.fieldLogStatusChip}>{item.visibility.replace(/_/g, " ")}</span>
        ) : null}
      </div>
      <h3 className={styles.fieldLogTitle}>
        {item.sourceHref ? (
          <Link href={item.sourceHref} className="hover:text-primary">
            {item.title}
          </Link>
        ) : (
          item.title
        )}
      </h3>
      <p className={styles.fieldLogSummary}>{item.summary}</p>
      <p className={styles.fieldLogMeta}>{new Date(item.occurredAt).toLocaleString()}</p>
      {item.rewards && item.rewards.length > 0 ? (
        <div className={styles.fieldLogRewards}>
          {item.rewards.map((r) => (
            <RewardChip key={r.id} title={r.title} status={r.status} compact />
          ))}
        </div>
      ) : null}
    </article>
  );
}
