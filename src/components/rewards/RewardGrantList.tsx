import type { RewardGrantSummary } from "@/lib/rewards/reward-grant-types";
import { RewardChip } from "@/components/rewards/RewardChip";
import styles from "@/components/rewards/rewards.module.css";

interface RewardGrantListProps {
  rewards: RewardGrantSummary[];
  emptyMessage?: string;
}

export function RewardGrantList({
  rewards,
  emptyMessage = "No reward traces recorded yet.",
}: RewardGrantListProps) {
  if (rewards.length === 0) {
    return <p className="font-mono text-xs text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <div className={styles.fieldLogRewards}>
      {rewards.map((r) => (
        <RewardChip key={r.id} title={r.title} status={r.status} />
      ))}
    </div>
  );
}
