"use client";

import { useEffect, useState, useTransition } from "react";
import { DiceResultPanel } from "@/components/mmo/dice/DiceResultPanel";
import { DiceStakeSelector } from "@/components/mmo/dice/DiceStakeSelector";
import { EdictBalance } from "@/components/economy/EdictBalance";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import styles from "@/components/mmo/dice/dice.module.css";
import { rollCerberusAction } from "@/lib/actions/dice-games";
import { DICE_STAKE_PRESETS } from "@/lib/mmo/dice/types";
import type { DiceWalletSummary } from "@/lib/mmo/dice/types";
import { cn } from "@/lib/utils";

interface CerberusPlayClientProps {
  initialWallet: DiceWalletSummary;
  lowStim?: boolean;
}

type CerberusResult = {
  resultLabel: string;
  resultSummary: string;
  playerRolls: number[];
  gateRolls: number[];
  headDetails: { head: string; gate: number; playerDie: number; outcome: string }[];
  edictDeltaSilver: number;
  badgeUnlocks: string[];
  itemRewards: string[];
  wallet: DiceWalletSummary;
};

function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `cerberus-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function CerberusPlayClient({
  initialWallet,
  lowStim: lowStimProp,
}: CerberusPlayClientProps) {
  const [wallet, setWallet] = useState(initialWallet);
  const [stakeSilver, setStakeSilver] = useState<number>(DICE_STAKE_PRESETS[0]);
  const [result, setResult] = useState<CerberusResult | null>(null);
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

  const canPlay =
    wallet.limits.cerberusRemaining > 0 &&
    !wallet.limits.capReached &&
    wallet.silverEdicts >= stakeSilver;

  function handleRoll() {
    setError(null);
    setHealthyMessage(null);
    startTransition(async () => {
      const response = await rollCerberusAction({
        stakeSilver,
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
        <p className={styles.opponentName}>Cerberus</p>
        <p className={styles.opponentLore}>
          Three thresholds. Ash Head tests courage. Bone Head tests patience. Starved Head tests
          restraint. Pass two of three gates to win.
        </p>
        <div className="mt-3">
          <EdictBalance totalSilver={wallet.silverEdicts} compact />
        </div>
        <p className="mt-2 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
          Plays remaining today: {wallet.limits.cerberusRemaining}
        </p>
      </div>

      {error ? (
        <SystemAlert title="Gate blocked" message={error} variant="error" />
      ) : null}
      {healthyMessage ? (
        <SystemAlert title="Healthy stop" message={healthyMessage} variant="info" />
      ) : null}

      <DiceStakeSelector
        stakeSilver={stakeSilver}
        onStakeChange={setStakeSilver}
        disabled={pending}
        maxStake={wallet.silverEdicts}
      />

      <CommandButton onClick={handleRoll} disabled={pending || !canPlay}>
        {pending ? "Approaching..." : "Approach the Gate"}
      </CommandButton>

      {result ? (
        <div className={styles.rollReveal}>
          <DiceResultPanel
            resultLabel={result.resultLabel}
            resultSummary={result.resultSummary}
            playerRolls={result.playerRolls}
            gateRolls={result.gateRolls}
            opponentLabel="Gate values"
            headDetails={result.headDetails}
            edictDeltaSilver={result.edictDeltaSilver}
            badgeUnlocks={result.badgeUnlocks}
            itemRewards={result.itemRewards}
            walletTotalSilver={result.wallet.silverEdicts}
          />
        </div>
      ) : null}
    </div>
  );
}
