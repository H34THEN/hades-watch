"use client";

import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  buildCirceEchoNote,
  CIRCE_ECHO_DRAFT_KEY,
  circeEchoJournalUrl,
} from "@/lib/arcane-tools/sigilvein/circe-echo";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";

export function SigilveinCirceEchoButton({
  reading,
  journalNotes,
}: {
  reading: SigilveinReadingPayload;
  journalNotes?: string | null;
}) {
  const router = useRouter();

  function handleEcho() {
    if (
      !window.confirm(
        "Create a private CIRCE journal note from this SIGILVEIN reading? This does not analyze or diagnose the reading.",
      )
    ) {
      return;
    }
    const note = buildCirceEchoNote(reading, journalNotes);
    try {
      sessionStorage.setItem(CIRCE_ECHO_DRAFT_KEY, note);
    } catch {
      /* ignore */
    }
    router.push(circeEchoJournalUrl());
  }

  return (
    <div>
      <CommandButton variant="secondary" onClick={handleEcho}>
        Echo to CIRCE Journal
      </CommandButton>
      <p className="mt-2 text-xs text-muted-foreground">
        This creates a private note only. It does not analyze, diagnose, or decide what the reading means.
      </p>
    </div>
  );
}
