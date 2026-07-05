"use client";

import { useState, useTransition } from "react";
import { completePlayablePromptAction } from "@/lib/actions/expanded-play";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { CompletionHud } from "@/components/rewards/CompletionHud";
import type { CompletionFeedback } from "@/lib/rewards/reward-grant-types";
import styles from "@/components/mmo/text-mmo.module.css";
import type { PromptWithStatus } from "@/lib/queries/expanded-play";

interface PlayPromptCompleteFormProps {
  prompt: PromptWithStatus;
  showBody?: boolean;
  showUrl?: boolean;
  ctaLabel?: string;
  disabled?: boolean;
  returnHref?: string;
  completionTitle?: string;
  completionLines?: string[];
  returnLabel?: string;
}

export function PlayPromptCompleteForm({
  prompt,
  showBody = false,
  showUrl = false,
  ctaLabel,
  disabled,
  returnHref,
  completionTitle,
  completionLines,
  returnLabel,
}: PlayPromptCompleteFormProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<CompletionFeedback | null>(null);

  const readOnly = [
    "READ_SIGNAL",
    "VISIT_ARCHIVE",
    "VISIT_FACTION_FLOOR",
    "JOIN_DISCUSSION",
    "VISIT_PROFILE_WORLD",
    "READ_NET_NEIGHBOR",
    "OPEN_DEAD_DROP",
    "VISIT_SIGNAL_PLAYER",
    "REST_SIGNAL",
    "MARK_COMPLETE",
    "ATTEMPT_CIPHER",
  ].includes(prompt.actionType);

  const label =
    ctaLabel ??
    (prompt.userPending
      ? "Review Pending"
      : prompt.userCompleted
        ? "Completed"
        : readOnly || prompt.actionType === "REST_SIGNAL"
          ? "Mark Complete"
          : "Submit Relay");

  const isDisabled = disabled || pending || prompt.userCompleted || prompt.userPending;

  if (feedback?.signalRecorded) {
    const isFaction = prompt.functionSlug === "weekly-faction-calls";
    const isForum = prompt.functionSlug === "forum-quests";
    const isGuild = prompt.functionSlug === "guild-projects";
    const isRest = prompt.slug === "daily-rest-signal";
    const defaultTitle = isForum
      ? feedback.pendingReview
        ? "Forum Signal Submitted"
        : "Forum Signal Recorded"
      : isGuild
        ? "Guild Signal Filed"
        : isFaction
          ? "Signal Submitted"
          : isRest
            ? "Rest Signal Recorded"
            : "Signal Recorded";
    const defaultLines = isForum
      ? feedback.pendingReview
        ? ["Archivist review pending.", "Reward pending review."]
        : ["Field Log created.", "Reward hook triggered."]
      : isGuild
        ? ["Cell work awaiting review.", "Reward pending review."]
        : isFaction
          ? ["Review pending.", "Reward pending review."]
          : feedback.pendingReview
            ? ["Field Log created.", "Review pending.", "Reward pending review."]
            : ["Field Log created.", "Reward hook triggered."];
    const defaultReturnHref = isForum
      ? "/community/forums/quests"
      : isGuild
        ? returnHref ?? "/community/guilds/projects"
        : isFaction
          ? "/mmo/faction-calls"
          : "/mmo/daily-signals";
    const defaultReturnLabel = isForum
      ? "Return to Forum Quests →"
      : isGuild
        ? "Return to Guild Projects →"
        : isFaction
          ? "Return to Faction Calls →"
          : "Return to Daily Signals →";

    return (
      <CompletionHud
        feedback={feedback}
        title={completionTitle ?? defaultTitle}
        lines={completionLines ?? defaultLines}
        returnHref={returnHref ?? defaultReturnHref}
        returnLabel={returnLabel ?? defaultReturnLabel}
      />
    );
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await completePlayablePromptAction(prompt.slug, {
        body: (formData.get("body") as string) || undefined,
        url: (formData.get("url") as string) || undefined,
        proofText: (formData.get("proofText") as string) || undefined,
      });
      if (!result.success) {
        setError(result.error ?? "Could not complete signal.");
        return;
      }
      if (result.feedback) setFeedback(result.feedback);
    });
  }

  return (
    <form action={handleSubmit} className="mt-4 space-y-3">
      {error ? <SystemAlert title="Signal blocked" message={error} variant="error" /> : null}
      {showBody && !readOnly && (
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor={`body-${prompt.slug}`}>
            Response
          </label>
          <textarea
            id={`body-${prompt.slug}`}
            name="body"
            className={styles.textarea}
            maxLength={2000}
            placeholder="Safe, fictional, non-targeting response..."
            required={!readOnly}
          />
        </div>
      )}
      {showUrl && (
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor={`url-${prompt.slug}`}>
            {prompt.functionSlug === "forum-quests" ? "Forum thread or reply link" : "URL (optional)"}
          </label>
          <input
            id={`url-${prompt.slug}`}
            name="url"
            type="url"
            className={styles.input}
            required={prompt.reviewRequired && prompt.functionSlug === "forum-quests"}
            placeholder="/community/threads/..."
          />
        </div>
      )}
      <CommandButton type="submit" size="sm" disabled={isDisabled}>
        {pending ? "Relaying..." : label}
      </CommandButton>
    </form>
  );
}
