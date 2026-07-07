import { toEdictDisplay } from "@/lib/economy/edicts";
import { cn } from "@/lib/utils";

interface EdictBalanceProps {
  totalSilver: number;
  compact?: boolean;
  className?: string;
}

export function EdictBalance({ totalSilver, compact = false, className }: EdictBalanceProps) {
  const display = toEdictDisplay(totalSilver);

  return (
    <div className={cn("font-mono", className)}>
      <p className={cn("tracking-wider uppercase", compact ? "text-xs" : "text-sm")}>
        {compact ? display.compactLabel : display.label}
      </p>
      {!compact && display.goldEdicts > 0 && display.silverEdicts > 0 ? (
        <p className="mt-0.5 text-xs text-muted-foreground">
          {display.goldEdicts} Gold · {display.silverEdicts} Silver
        </p>
      ) : null}
      <p className="mt-1 text-[10px] tracking-wide text-muted-foreground/80">
        Fictional in-world currency only
      </p>
    </div>
  );
}
