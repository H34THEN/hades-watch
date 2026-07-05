"use client";

import { useState, useTransition } from "react";
import { submitGuildProjectAction } from "@/lib/actions/expanded-play";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { CompletionHud } from "@/components/rewards/CompletionHud";
import type { CompletionFeedback } from "@/lib/rewards/reward-grant-types";
import styles from "@/components/mmo/text-mmo.module.css";

interface GuildProjectSubmitFormProps {
  guildSlug: string;
  projectSlug: string;
  projectTitle: string;
  disabled?: boolean;
}

export function GuildProjectSubmitForm({
  guildSlug,
  projectSlug,
  projectTitle,
  disabled,
}: GuildProjectSubmitFormProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<CompletionFeedback | null>(null);

  if (feedback?.signalRecorded) {
    return (
      <CompletionHud
        feedback={feedback}
        title="Guild Signal Filed"
        lines={["Cell work awaiting review.", "Reward pending review."]}
        returnHref={`/community/guilds/${guildSlug}/projects`}
        returnLabel="Return to Guild Projects →"
      />
    );
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await submitGuildProjectAction(guildSlug, projectSlug, {
        body: formData.get("body") as string,
        url: (formData.get("url") as string) || undefined,
      });
      if (!result.success) {
        setError(result.error ?? "Could not file guild contribution.");
        return;
      }
      if (result.feedback) setFeedback(result.feedback);
    });
  }

  return (
    <form action={handleSubmit} className="mt-4 space-y-3">
      {error ? <SystemAlert title="Submission blocked" message={error} variant="error" /> : null}
      <p className="font-mono text-[10px] text-muted-foreground">
        Filing cell work for: {projectTitle}
      </p>
      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor={`guild-body-${projectSlug}`}>
          Contribution Note
        </label>
        <textarea
          id={`guild-body-${projectSlug}`}
          name="body"
          className={styles.textarea}
          required
          maxLength={2000}
          placeholder="What your guild cell did — no private data, no targeting..."
        />
      </div>
      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor={`guild-url-${projectSlug}`}>
          Reference URL (optional)
        </label>
        <input id={`guild-url-${projectSlug}`} name="url" type="url" className={styles.input} />
      </div>
      <CommandButton type="submit" size="sm" disabled={disabled || pending}>
        {pending ? "Filing..." : "Submit for Review"}
      </CommandButton>
    </form>
  );
}
