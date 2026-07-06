"use client";

import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import type { SigilveinCastVisualState } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export type SigilveinCastControlBarProps = {
  visualState: SigilveinCastVisualState;
  canCast: boolean;
  canOrganize: boolean;
  canContinue?: boolean;
  onBack: () => void;
  onCast: () => void;
  onOrganize: () => void;
  onContinue?: () => void;
};

export function SigilveinCastControlBar({
  visualState,
  canCast,
  canOrganize,
  canContinue = false,
  onBack,
  onCast,
  onOrganize,
  onContinue,
}: SigilveinCastControlBarProps) {
  const organized = visualState === "sorted" || visualState === "result";
  const casting = visualState === "casting" || visualState === "sorting";

  return (
    <div className={cn(sigilStyles.castControlBar, "sticky top-0 z-10")}>
      <div className={cn(styles.stepNav, "flex-wrap gap-2")}>
        <CommandButton variant="secondary" onClick={onBack}>
          Back
        </CommandButton>
        <CommandButton onClick={onCast} disabled={!canCast || casting}>
          {visualState === "scattered" || visualState === "sorted" ? "Scatter Again" : "Cast Glyphs"}
        </CommandButton>
        <CommandButton variant="secondary" onClick={onOrganize} disabled={!canOrganize || casting}>
          {organized ? "Organized" : "Organize"}
        </CommandButton>
        {onContinue ? (
          <CommandButton variant="secondary" onClick={onContinue} disabled={!canContinue}>
            Read Signal
          </CommandButton>
        ) : null}
      </div>
    </div>
  );
}
