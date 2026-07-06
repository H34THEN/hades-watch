"use client";

import { SigilveinSafetyNotice } from "@/components/arcane-tools/sigilvein/SigilveinSafetyNotice";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { cn } from "@/lib/utils";

export function SigilveinSafetyDropdown({ className }: { className?: string }) {
  return (
    <details className={cn(sigilStyles.safetyDropdown, className)}>
      <summary className={sigilStyles.safetyDropdownSummary}>Safety &amp; disclaimers</summary>
      <div className={sigilStyles.safetyDropdownPanel}>
        <SigilveinSafetyNotice />
        <p className="mt-2 text-xs text-muted-foreground">
          Decorative scatter rotation is not a reversed rune. Orientation is Clear or Shadow Signal only.
        </p>
      </div>
    </details>
  );
}
