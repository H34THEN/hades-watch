"use client";

import Link from "next/link";
import type { CirceEntry } from "@/generated/prisma/client";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  formatRegulationSummary,
  helpfulnessLabel,
  regulationToolLabel,
} from "@/lib/circe/regulation-sessions";
import styles from "@/components/circe/circe.module.css";

export function RegulationSavedPanel({
  entry,
  sourceEntryId,
  lowStim = false,
}: {
  entry: CirceEntry;
  sourceEntryId?: string | null;
  lowStim?: boolean;
}) {
  const linked = sourceEntryId ?? entry.sourceEntryId;

  return (
    <div className={lowStim ? styles.signalCardLowStim : undefined}>
      <CirceHudPanel accent title="SUPPORT RECORDED">
        <p className="text-lg">Private session saved.</p>
        <p className="mt-2 text-sm text-muted-foreground">No need to decide what it means yet.</p>
        {linked ? (
          <p className="mt-2 text-sm text-primary">Linked to your earlier body signal.</p>
        ) : null}
        <dl className="mt-4 grid gap-2 text-sm">
          <div>
            <dt className="text-muted-foreground">Support Tool</dt>
            <dd>{regulationToolLabel(entry.regulationType)}</dd>
          </div>
          {entry.regulationDurationSec != null ? (
            <div>
              <dt className="text-muted-foreground">Session Length</dt>
              <dd>{entry.regulationDurationSec}s</dd>
            </div>
          ) : null}
          {entry.regulationSteps != null ? (
            <div>
              <dt className="text-muted-foreground">Steps Completed</dt>
              <dd>{entry.regulationSteps}</dd>
            </div>
          ) : null}
          {entry.helpfulnessRating ? (
            <div>
              <dt className="text-muted-foreground">Helpfulness</dt>
              <dd>{helpfulnessLabel(entry.helpfulnessRating)}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">Private Record</dt>
            <dd>{formatRegulationSummary(entry)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-muted-foreground">Support can be recorded without explaining it.</p>
      </CirceHudPanel>

      <div className={`${styles.stepNav} mt-6`}>
        {linked ? (
          <Link href={`/arcane-tools/circe/reflection/${linked}`}>
            <CommandButton>Return to Reflection</CommandButton>
          </Link>
        ) : null}
        <Link href="/arcane-tools/circe/journal">
          <CommandButton variant="secondary">View Journal</CommandButton>
        </Link>
        <Link href="/arcane-tools/circe/review?entryMode=REGULATION">
          <CommandButton variant="secondary">View Review</CommandButton>
        </Link>
        <Link href="/arcane-tools/circe/patterns?category=regulation">
          <CommandButton variant="secondary">Open Patterns</CommandButton>
        </Link>
        <Link href="/arcane-tools/circe">
          <CommandButton>Home</CommandButton>
        </Link>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        You can regulate now, review later, or go home.
      </p>
    </div>
  );
}
