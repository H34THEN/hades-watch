"use client";

import { useEffect, useState, useTransition } from "react";
import { DiceResultPanel } from "@/components/mmo/dice/DiceResultPanel";
import { EdictBalance } from "@/components/economy/EdictBalance";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import styles from "@/components/mmo/dice/dice.module.css";
import { rollDailyThreadAction } from "@/lib/actions/dice-games";
import {
  DICE_DAILY_PARTICIPATION_SILVER,
  DICE_DAILY_SUCCESS_SILVER,
  type DiceWalletSummary,
} from "@/lib/mmo/dice/types";
import { cn } from "@/lib/utils";

interface DailyThreadClientProps {
  initialWallet: DiceWalletSummary;
  lowStim?: boolean;
}

type DailyResult = {
  playerRolls: number[];
  targetRolls: number[];
  success: boolean;
  edictDeltaSilver: number;
  resultSummary: string;
  wallet: DiceWalletSummary;
};

function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `daily-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function DailyThreadClient({
  initialWallet,
  lowStim: lowStimProp,
}: DailyThreadClientProps) {
  const [wallet, setWallet] = useState(initialWallet);
  const [result, setResult] = useState<DailyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [healthyMessage, setHealthyMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [lowStim, setLowStim] = useState(lowStimProp ?? false);

  useEffect(() => {
    if (lowStimProp !== undefined) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setLowStim(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [lowStimProp]);

  const alreadyComplete = wallet.limits.dailyComplete;

  function handleRoll() {
    setError(null);
    setHealthyMessage(null);
    startTransition(async () => {
      const response = await rollDailyThreadAction({
        idempotencyKey: newIdempotencyKey(),
      });
      if (!response.ok) {
        setError(response.error);
        if (response.healthyMessage) setHealthyMessage(response.healthyMessage);
        return;
      }
      setResult(response.data);
      setWallet(response.data.wallet);
    });
  }

  return (
    <div className={cn(styles.playArea, lowStim && styles.lowStim)}>
      <div className={styles.opponentCard}>
        <p className={styles.opponentName}>Daily Thread</p>
        <p className={styles.opponentLore}>
          One seeded challenge per day. No stake required. Participation earns{" "}
          {DICE_DAILY_PARTICIPATION_SILVER} Silver Edicts; success adds{" "}
          {DICE_DAILY_SUCCESS_SILVER} more. Missing a day carries no shame.
        </p>
        <div className="mt-3">
          <EdictBalance totalSilver={wallet.silverEdicts} compact />
        </div>
      </div>

      {alreadyComplete && !result ? (
        <SystemAlert
          title="Thread recorded"
          message="Daily Thread already recorded. Return tomorrow without shame."
          variant="info"
        />
      ) : null}

      {error ? (
        <SystemAlert title="Thread blocked" message={error} variant="error" />
      ) : null}
      {healthyMessage ? (
        <SystemAlert title="Return when ready" message={healthyMessage} variant="info" />
      ) : null}

      <CommandButton onClick={handleRoll} disabled={pending || (alreadyComplete && !result)}>
        {pending ? "Rolling..." : "Daily Thread"}
      </CommandButton>

      {result ? (
        <div className={styles.rollReveal}>
          <DiceResultPanel
            resultLabel={result.success ? "Thread Held" : "Thread Marked"}
            resultSummary={result.resultSummary}
            playerRolls={result.playerRolls}
            opponentRolls={result.targetRolls}
            opponentLabel="Daily target"
            edictDeltaSilver={result.edictDeltaSilver}
            walletTotalSilver={result.wallet.silverEdicts}
          />
        </div>
      ) : null}
    </div>
  );
}
