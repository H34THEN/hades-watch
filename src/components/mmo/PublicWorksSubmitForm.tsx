"use client";

import { useState, useTransition } from "react";
import { submitPublicWorksTaskAction } from "@/lib/actions/expanded-play";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { CompletionHud } from "@/components/rewards/CompletionHud";
import type { CompletionFeedback } from "@/lib/rewards/reward-grant-types";
import styles from "@/components/mmo/text-mmo.module.css";

export function PublicWorksSubmitForm({ taskSlug }: { taskSlug: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<CompletionFeedback | null>(null);

  if (feedback?.signalRecorded) {
    return (
      <CompletionHud
        feedback={feedback}
        title="Public Works Signal Filed"
        lines={["Archivist review pending.", "Reward pending review."]}
        returnHref="/community/public-works"
        returnLabel="Return to Public Works →"
      />
    );
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await submitPublicWorksTaskAction(taskSlug, {
        body: formData.get("body") as string,
        url: (formData.get("url") as string) || undefined,
      });
      if (!result.success) {
        setError(result.error ?? "Could not submit task.");
        return;
      }
      if (result.feedback) setFeedback(result.feedback);
    });
  }

  return (
    <form action={handleSubmit} className="mt-4 space-y-3">
      {error ? <SystemAlert title="Submission blocked" message={error} variant="error" /> : null}
      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="pw-body">
          Completion Note
        </label>
        <textarea
          id="pw-body"
          name="body"
          className={styles.textarea}
          required
          maxLength={2000}
          placeholder="What you did, without private data or exploit details..."
        />
      </div>
      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="pw-url">
          Reference URL (optional)
        </label>
        <input id="pw-url" name="url" type="url" className={styles.input} />
      </div>
      <CommandButton type="submit" size="sm" disabled={pending}>
        {pending ? "Submitting..." : "Submit for Review"}
      </CommandButton>
    </form>
  );
}
