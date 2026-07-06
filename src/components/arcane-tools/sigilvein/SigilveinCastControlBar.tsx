"use client";

import { CommandButton } from "@/components/terminal/CommandButton";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import type { SigilveinCastVisualState } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

export type SigilveinCastControlBarProps = {
  visualState: SigilveinCastVisualState;
  canCast: boolean;
  canOrganize: boolean;
  canContinue?: boolean;
  statusHint?: string | null;
  onBack: () => void;
  onCast: () => void;
  onOrganize: () => void;
  onContinue?: () => void;
  settingsSlot?: React.ReactNode;
  leadingSlot?: React.ReactNode;
};

export function SigilveinCastControlBar({
  visualState,
  canCast,
  canOrganize,
  canContinue = false,
  statusHint,
  onBack,
  onCast,
  onOrganize,
  onContinue,
  settingsSlot,
  leadingSlot,
}: SigilveinCastControlBarProps) {
  const organized = visualState === "sorted" || visualState === "result";
  const casting = visualState === "casting" || visualState === "sorting";

  return (
    <div className={cn(sigilStyles.castControlBar, "sticky top-0 z-10")}>
      <div className={sigilStyles.castCompactTopRow}>
        {leadingSlot}
        {statusHint ? <p className={sigilStyles.castStatusHint}>{statusHint}</p> : null}
      </div>

      <div className={sigilStyles.castControlRow}>
        <div className={sigilStyles.castButtonGroup}>
          <CommandButton size="sm" variant="secondary" onClick={onBack}>
            Back
          </CommandButton>
          <CommandButton size="sm" onClick={onCast} disabled={!canCast || casting}>
            {visualState === "scattered" || visualState === "sorted" ? "Scatter Again" : "Cast Glyphs"}
          </CommandButton>
          <CommandButton size="sm" variant="secondary" onClick={onOrganize} disabled={!canOrganize || casting}>
            {organized ? "Organized" : "Organize"}
          </CommandButton>
          {onContinue ? (
            <CommandButton size="sm" variant="secondary" onClick={onContinue} disabled={!canContinue}>
              Read Signal
            </CommandButton>
          ) : null}
        </div>
        {settingsSlot}
      </div>
    </div>
  );
}
