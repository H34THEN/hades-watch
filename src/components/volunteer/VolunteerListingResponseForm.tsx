"use client";

import { useState, useTransition } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { submitListingResponseAction } from "@/lib/actions/volunteer-board";
import styles from "@/components/mmo/text-mmo.module.css";

export function VolunteerListingResponseForm({
  listingSlug,
  disabled,
}: {
  listingSlug: string;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (disabled) {
    return (
      <p className="font-mono text-xs text-muted-foreground">
        Operative approval required to respond.
      </p>
    );
  }

  if (sent) {
    return (
      <SystemAlert
        title="Response filed"
        message="Your signal was sent privately to the listing owner. No contact details were shared."
        variant="success"
      />
    );
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await submitListingResponseAction(formData);
      if (!result.success) {
        setError(result.error ?? "Could not send response.");
        return;
      }
      setSent(true);
    });
  }

  return (
    <form action={handleSubmit} className="mt-4 space-y-3 border-t border-border/40 pt-4">
      <input type="hidden" name="listingSlug" value={listingSlug} />
      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="lr-message">
          Short message
        </label>
        <textarea
          id="lr-message"
          name="message"
          className={styles.textarea}
          required
          minLength={20}
          maxLength={5000}
          rows={4}
          placeholder="How you can help or what you need clarified — no phone/email."
        />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="lr-skills">
            Relevant skills (optional)
          </label>
          <input id="lr-skills" name="skills" className={styles.input} maxLength={1000} />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="lr-availability">
            Availability (optional)
          </label>
          <input id="lr-availability" name="availability" className={styles.input} maxLength={500} />
        </div>
      </div>
      <label className="flex items-start gap-2 font-mono text-xs text-muted-foreground">
        <input type="checkbox" name="consentRelay" required className="mt-1" />
        I consent to safe platform relay only.
      </label>
      {error ? <SystemAlert title="Response blocked" message={error} variant="error" /> : null}
      <CommandButton type="submit" size="sm" disabled={pending}>
        {pending ? "Sending..." : "Offer to Help / Ask a Question"}
      </CommandButton>
    </form>
  );
}
