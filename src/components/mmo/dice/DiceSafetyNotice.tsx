import { DICE_SAFETY_COPY } from "@/lib/mmo/dice/safety";
import { cn } from "@/lib/utils";
import styles from "@/components/mmo/dice/dice.module.css";

interface DiceSafetyNoticeProps {
  compact?: boolean;
  className?: string;
}

export function DiceSafetyNotice({ compact = false, className }: DiceSafetyNoticeProps) {
  if (compact) {
    return (
      <details className={cn(styles.safetyDetails, className)}>
        <summary className={styles.safetySummary}>{DICE_SAFETY_COPY.headline}</summary>
        <div className={styles.safetyBody}>
          <p>{DICE_SAFETY_COPY.body}</p>
          <p>{DICE_SAFETY_COPY.edicts}</p>
          <p>{DICE_SAFETY_COPY.notProphecy}</p>
          <p>{DICE_SAFETY_COPY.breaks}</p>
        </div>
      </details>
    );
  }

  return (
    <aside
      className={cn(
        "rounded-lg border border-primary/25 bg-card/60 p-4 font-mono text-sm backdrop-blur-sm",
        className,
      )}
      aria-labelledby="dice-safety-title"
    >
      <h2 id="dice-safety-title" className="mb-2 text-xs tracking-widest text-primary uppercase">
        {DICE_SAFETY_COPY.headline}
      </h2>
      <div className="space-y-2 text-muted-foreground">
        <p>{DICE_SAFETY_COPY.body}</p>
        <p>{DICE_SAFETY_COPY.edicts}</p>
        <p>{DICE_SAFETY_COPY.notProphecy}</p>
        <p>{DICE_SAFETY_COPY.breaks}</p>
        <p className="text-xs text-muted-foreground/80">{DICE_SAFETY_COPY.stake}</p>
      </div>
    </aside>
  );
}
