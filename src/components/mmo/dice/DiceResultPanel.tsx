import { EdictBalance } from "@/components/economy/EdictBalance";
import { formatDice, sumDice } from "@/lib/mmo/dice/roll";
import styles from "@/components/mmo/dice/dice.module.css";
import { cn } from "@/lib/utils";

interface HeadDetail {
  head: string;
  gate: number;
  playerDie: number;
  outcome: string;
}

interface DiceResultPanelProps {
  resultLabel: string;
  resultSummary: string;
  playerRolls: number[];
  opponentRolls?: number[];
  opponentLabel?: string;
  gateRolls?: number[];
  headDetails?: HeadDetail[];
  edictDeltaSilver: number;
  badgeUnlocks?: string[];
  itemRewards?: string[];
  walletTotalSilver?: number;
  className?: string;
}

function edictDeltaClass(delta: number): string {
  if (delta > 0) return styles.edictGain;
  if (delta < 0) return styles.edictLoss;
  return styles.edictNeutral;
}

function headRowClass(outcome: string): string {
  if (outcome === "pass") return styles.headPass;
  if (outcome === "bargain") return styles.headBargain;
  return styles.headDenied;
}

export function DiceResultPanel({
  resultLabel,
  resultSummary,
  playerRolls,
  opponentRolls,
  opponentLabel = "Opponent",
  gateRolls,
  headDetails,
  edictDeltaSilver,
  badgeUnlocks = [],
  itemRewards = [],
  walletTotalSilver,
  className,
}: DiceResultPanelProps) {
  const deltaPrefix =
    edictDeltaSilver > 0 ? "+" : edictDeltaSilver < 0 ? "−" : "";

  return (
    <section
      className={cn(styles.resultPanel, className)}
      aria-live="polite"
      aria-label={`Result: ${resultLabel}`}
    >
      <h3 className={styles.resultLabel}>{resultLabel}</h3>
      <p className={styles.resultSummary}>{resultSummary}</p>

      <div className={styles.rollRow}>
        <div className={styles.rollGroup}>
          <p className={styles.rollGroupLabel}>Your bones</p>
          <p className={styles.diceValues} aria-label={`Your roll: ${playerRolls.join(", ")}`}>
            {formatDice(playerRolls)}
          </p>
          <p className={styles.diceSum}>Total {sumDice(playerRolls)}</p>
        </div>

        {opponentRolls && opponentRolls.length > 0 ? (
          <div className={styles.rollGroup}>
            <p className={styles.rollGroupLabel}>{opponentLabel}</p>
            <p
              className={styles.diceValues}
              aria-label={`${opponentLabel} roll: ${opponentRolls.join(", ")}`}
            >
              {formatDice(opponentRolls)}
            </p>
            <p className={styles.diceSum}>Total {sumDice(opponentRolls)}</p>
          </div>
        ) : null}

        {gateRolls && gateRolls.length > 0 && !opponentRolls?.length ? (
          <div className={styles.rollGroup}>
            <p className={styles.rollGroupLabel}>Gate values</p>
            <p className={styles.diceValues}>{formatDice(gateRolls)}</p>
          </div>
        ) : null}
      </div>

      {headDetails && headDetails.length > 0 ? (
        <div className={styles.headResults} aria-label="Cerberus gate results">
          {headDetails.map((head) => (
            <div
              key={head.head}
              className={cn(styles.headRow, headRowClass(head.outcome))}
            >
              {head.head}: gate {head.gate} vs your {head.playerDie} — {head.outcome}
            </div>
          ))}
        </div>
      ) : null}

      <p className={cn(styles.edictDelta, edictDeltaClass(edictDeltaSilver))}>
        Edict delta: {deltaPrefix}
        {Math.abs(edictDeltaSilver)} Silver Edicts
        {edictDeltaSilver === 0 ? " (ledger still)" : ""}
      </p>

      {walletTotalSilver !== undefined ? (
        <div className="mt-2">
          <EdictBalance totalSilver={walletTotalSilver} compact />
        </div>
      ) : null}

      {(badgeUnlocks.length > 0 || itemRewards.length > 0) && (
        <div className={styles.rewardTags}>
          {badgeUnlocks.map((badge) => (
            <span key={badge} className={styles.rewardTag}>
              Badge: {badge}
            </span>
          ))}
          {itemRewards.map((item) => (
            <span key={item} className={styles.rewardTag}>
              Item: {item}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
