import { SIGILVEIN_DISCLAIMER, SIGILVEIN_MOTTO } from "@/lib/arcane-tools/sigilvein/types";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

export function SigilveinSafetyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={cn(styles.safetyNotice, compact && styles.safetyCompact)}>
      <p>SIGILVEIN is a symbolic reflection tool, not a prediction engine.</p>
      <p className="mt-2">The glyphs do not decide for you.</p>
      <p className="mt-2">
        Rune meanings used here are reflective interpretations, not fixed historical commands.
      </p>
      <p className="mt-2">
        Hades Watch rejects extremist and exclusionary misuse of runic symbols.
      </p>
      <p className="mt-2">Take what is useful. Leave what is not. You remain the final interpreter.</p>
      <p className="mt-2 font-mono text-xs">
        No glyph belongs to hate. No archive serves supremacy. No ancient mark excuses modern cruelty.
      </p>
      <p className="mt-2">
        This tool is not medical, legal, financial, mental health, or crisis support.
      </p>
      <p className="mt-2 italic">{SIGILVEIN_MOTTO}</p>
      {!compact ? <p className="mt-2 text-xs">{SIGILVEIN_DISCLAIMER}</p> : null}
    </aside>
  );
}
