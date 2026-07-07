"use client";

import { useEffect, useState, useTransition } from "react";
import { DiceResultPanel } from "@/components/mmo/dice/DiceResultPanel";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import styles from "@/components/mmo/dice/dice.module.css";
import { completePracticeAction } from "@/lib/actions/dice-games";
import { resolveFatesThrow } from "@/lib/mmo/dice/resolve-fates";
import { roll3d6 } from "@/lib/mmo/dice/roll";
import { cn } from "@/lib/utils";

interface PracticePreview {
  resultLabel: string;
  resultSummary: string;
  playerRolls: number[];
  opponentRolls: number[];
  edictDeltaSilver: number;
}

export function PracticeTableClient({ lowStim: lowStimProp }: { lowStim?: boolean }) {
  const [preview, setPreview] = useState<PracticePreview | null>(null);
  const [badgeUnlocks, setBadgeUnlocks] = useState<string[]>([]);
  const [tutorialMessage, setTutorialMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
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

  function handlePreviewRoll() {
    const playerRolls = roll3d6();
    const opponentRolls = roll3d6();
    const resolved = resolveFatesThrow(0, playerRolls, opponentRolls);
    setPreview({
      resultLabel: resolved.resultLabel,
      resultSummary: resolved.resultSummary,
      playerRolls: resolved.playerRolls,
      opponentRolls: resolved.opponentRolls ?? opponentRolls,
      edictDeltaSilver: 0,
    });
  }

  function handleCompleteTutorial() {
    setError(null);
    startTransition(async () => {
      const response = await completePracticeAction();
      if (!response.ok) {
        setError(response.error);
        return;
      }
      setTutorialMessage(response.data.message);
      setBadgeUnlocks(response.data.badgeUnlocks);
    });
  }

  return (
    <div className={cn(styles.playArea, lowStim && styles.lowStim)}>
      <div className={styles.opponentCard}>
        <p className={styles.opponentName}>Practice Table</p>
        <p className={styles.opponentLore}>
          No Edicts move here. Learn pattern priority, totals, and Thread Knot ties before sitting at
          the Thread Table. Preview rolls run client-side only.
        </p>
      </div>

      {error ? (
        <SystemAlert title="Practice blocked" message={error} variant="error" />
      ) : null}
      {tutorialMessage ? (
        <SystemAlert title="Tutorial complete" message={tutorialMessage} variant="success" />
      ) : null}

      <div className="flex flex-wrap gap-3">
        <CommandButton onClick={handlePreviewRoll} disabled={pending}>
          Try the Roll
        </CommandButton>
        <CommandButton
          onClick={handleCompleteTutorial}
          disabled={pending}
          variant="outline"
        >
          {pending ? "Recording..." : "Complete Tutorial"}
        </CommandButton>
      </div>

      {preview ? (
        <div className={styles.rollReveal}>
          <DiceResultPanel
            resultLabel={preview.resultLabel}
            resultSummary={preview.resultSummary}
            playerRolls={preview.playerRolls}
            opponentRolls={preview.opponentRolls}
            opponentLabel="Practice Fates"
            edictDeltaSilver={preview.edictDeltaSilver}
            badgeUnlocks={badgeUnlocks}
          />
        </div>
      ) : null}
    </div>
  );
}
