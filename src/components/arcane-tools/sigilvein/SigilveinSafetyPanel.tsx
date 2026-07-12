import { SIGILVEIN_MOTTO } from "@/lib/arcane-tools/sigilvein/types";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { cn } from "@/lib/utils";

/** Compact grey safety rail for desktop landing layout. */
export function SigilveinSafetyPanel({ className }: { className?: string }) {
  return (
    <aside className={cn(sigilStyles.safetyRailPanel, className)} aria-label="SIGILVEIN safety notes">
      <p className={sigilStyles.safetyRailLabel}>Reflective Tool · Not Prophecy</p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        The glyph is not the command. The signal is not the cage.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        SIGILVEIN is symbolic reflection, not prediction. The glyphs do not decide for you.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Rune meanings here are reflective interpretations, not fixed historical commands.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Hades Watch rejects extremist and exclusionary misuse of runic symbols.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        This tool is not medical, legal, financial, mental health, or crisis support.
      </p>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground italic">
        {SIGILVEIN_MOTTO}
      </p>
    </aside>
  );
}

/** Mobile-friendly collapsible safety disclosure. */
export function SigilveinSafetyDisclosure({ className }: { className?: string }) {
  return (
    <details className={cn(sigilStyles.safetyDisclosure, className)}>
      <summary className={sigilStyles.safetyDisclosureSummary}>
        Reflective Tool · Not Prophecy — View safety notes
      </summary>
      <div className={sigilStyles.safetyDisclosureBody}>
        <SigilveinSafetyPanel className="border-0 bg-transparent p-0" />
      </div>
    </details>
  );
}
