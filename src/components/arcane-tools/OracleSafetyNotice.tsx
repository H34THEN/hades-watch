import { ORVCL3_DISCLAIMER, ORVCL3_MOTTO } from "@/lib/arcane-tools/0rvcl3-types";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

export function OracleSafetyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={cn(styles.safetyNotice, compact && styles.safetyCompact)}>
      <p>0RVCL3 is a symbolic reflection tool, not a prediction engine.</p>
      <p className="mt-2">
        This reading does not replace medical, legal, financial, mental health, or crisis support.
      </p>
      <p className="mt-2">The cards do not decide for you. You remain the final interpreter.</p>
      <p className="mt-2 italic">{ORVCL3_MOTTO}</p>
      {!compact ? <p className="mt-2 text-xs">{ORVCL3_DISCLAIMER}</p> : null}
    </aside>
  );
}
