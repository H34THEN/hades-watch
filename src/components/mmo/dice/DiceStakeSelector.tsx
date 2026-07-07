"use client";

import { DICE_STAKE_PRESETS } from "@/lib/mmo/dice/types";
import { DICE_SAFETY_COPY } from "@/lib/mmo/dice/safety";
import styles from "@/components/mmo/dice/dice.module.css";
import { cn } from "@/lib/utils";

interface DiceStakeSelectorProps {
  stakeSilver: number;
  onStakeChange: (stake: number) => void;
  disabled?: boolean;
  maxStake?: number;
}

export function DiceStakeSelector({
  stakeSilver,
  onStakeChange,
  disabled = false,
  maxStake,
}: DiceStakeSelectorProps) {
  return (
    <fieldset className={styles.stakeSelector} disabled={disabled}>
      <legend className={styles.stakeLabel}>Fictional Stake (Silver Edicts)</legend>
      <div className={styles.stakePresets} role="group" aria-label="Stake presets">
        {DICE_STAKE_PRESETS.map((preset) => {
          const overMax = maxStake !== undefined && preset > maxStake;
          return (
            <button
              key={preset}
              type="button"
              className={cn(
                styles.stakeButton,
                stakeSilver === preset && styles.stakeButtonSelected,
              )}
              onClick={() => onStakeChange(preset)}
              disabled={disabled || overMax}
              aria-pressed={stakeSilver === preset}
            >
              {preset}s
            </button>
          );
        })}
      </div>
      <p className={styles.stakeHint}>{DICE_SAFETY_COPY.stake}</p>
    </fieldset>
  );
}
