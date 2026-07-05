"use client";

import { useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";
import { updateRegulationHelpfulness } from "@/lib/circe/actions";
import {
  HELPFULNESS_OPTIONS,
  type CirceHelpfulnessRating,
} from "@/lib/circe/regulation-sessions";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

export function HelpfulnessFollowUp({
  entryId,
  existingRating,
  onSaved,
}: {
  entryId: string;
  existingRating?: string | null;
  onSaved?: () => void;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [saved, setSaved] = useState(Boolean(existingRating));

  async function submit(rating: CirceHelpfulnessRating) {
    setStatus("Saving…");
    const result = await updateRegulationHelpfulness(entryId, rating, showNote ? note : undefined);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    setSaved(true);
    setStatus(null);
    onSaved?.();
  }

  if (saved) {
    return (
      <CirceHudPanel className="mt-4">
        <p className="text-sm text-muted-foreground">Saved for your private patterns.</p>
      </CirceHudPanel>
    );
  }

  return (
    <CirceHudPanel title="Did this help a little?" className="mt-4">
      {status ? <CirceStatusBanner message={status} /> : null}
      <p className="mb-4 text-sm text-muted-foreground">
        No answer is wrong. This is only for your private patterns.
      </p>
      <div className={styles.chipGrid}>
        {HELPFULNESS_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={cn(styles.chip, "min-h-[44px]")}
            onClick={() => submit(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {!showNote ? (
        <button
          type="button"
          className="mt-4 text-xs text-primary hover:underline"
          onClick={() => setShowNote(true)}
        >
          Anything you want CIRCE to remember?
        </button>
      ) : (
        <div className="mt-4">
          <label className="block text-xs text-muted-foreground">
            Private note (optional)
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="mt-1 w-full border border-border bg-background/60 px-3 py-2 text-sm"
              placeholder="Only you will see this."
            />
          </label>
          <CommandButton variant="secondary" className="mt-2" onClick={() => setShowNote(false)}>
            Hide note
          </CommandButton>
        </div>
      )}
    </CirceHudPanel>
  );
}
