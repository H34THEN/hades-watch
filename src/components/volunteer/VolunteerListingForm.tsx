"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { CompletionHud } from "@/components/rewards/CompletionHud";
import type { CompletionFeedback } from "@/lib/rewards/reward-grant-types";
import styles from "@/components/mmo/text-mmo.module.css";
import {
  VOLUNTEER_CRISIS_COPY,
  VOLUNTEER_LISTING_CATEGORIES,
  VOLUNTEER_LOCATION_LABELS,
  VOLUNTEER_PRIVACY_COPY,
  VOLUNTEER_URGENCY_LABELS,
} from "@/lib/volunteer/constants";

interface VolunteerListingFormProps {
  mode: "offer" | "request";
  action: (formData: FormData) => Promise<{
    success: boolean;
    error?: string;
    feedback?: CompletionFeedback;
    slug?: string;
  }>;
}

export function VolunteerListingForm({ mode, action }: VolunteerListingFormProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<CompletionFeedback | null>(null);

  if (feedback?.signalRecorded) {
    const hudTitle = mode === "offer" ? "Help Signal Filed" : "Assistance Signal Filed";
    return (
      <CompletionHud
        feedback={feedback}
        title={hudTitle}
        lines={
          feedback.pendingReview
            ? ["Steward review pending.", "No private contact shared.", "Privacy shield active."]
            : ["Listing saved.", "No private contact shared."]
        }
        returnHref="/community/volunteer/my-signals"
        returnLabel="View My Signals →"
      />
    );
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await action(formData);
      if (!result.success) {
        setError(result.error ?? "Could not file signal.");
        return;
      }
      if (result.feedback) setFeedback(result.feedback);
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {error ? <SystemAlert title="Signal blocked" message={error} variant="error" /> : null}

      {mode === "request" && (
        <SystemAlert title="Not an emergency service" message={VOLUNTEER_CRISIS_COPY} variant="warning" />
      )}

      <SystemAlert title="Privacy shield" message={VOLUNTEER_PRIVACY_COPY} variant="info" />

      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="vl-title">
          Title
        </label>
        <input id="vl-title" name="title" className={styles.input} required maxLength={120} />
      </div>

      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="vl-description">
          {mode === "offer" ? "What you can help with" : "What kind of help is needed"}
        </label>
        <textarea
          id="vl-description"
          name="description"
          className={styles.textarea}
          required
          minLength={20}
          maxLength={8000}
          rows={5}
          placeholder="Safe, fictional, non-targeting description. No phone numbers or private addresses."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="vl-category">
            Category
          </label>
          <select id="vl-category" name="category" className={styles.input} required>
            {Object.entries(VOLUNTEER_LISTING_CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="vl-location">
            Location mode
          </label>
          <select id="vl-location" name="locationMode" className={styles.input} required>
            {Object.entries(VOLUNTEER_LOCATION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {mode === "request" && (
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="vl-urgency">
            Urgency
          </label>
          <select id="vl-urgency" name="urgencyLevel" className={styles.input}>
            {Object.entries(VOLUNTEER_URGENCY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="vl-skills">
            {mode === "offer" ? "Skills offered" : "Relevant skills needed"}
          </label>
          <input id="vl-skills" name="skills" className={styles.input} maxLength={1000} />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="vl-time">
            Time estimate
          </label>
          <input id="vl-time" name="timeEstimate" className={styles.input} maxLength={64} placeholder="e.g. 1–2 hours" />
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="vl-availability">
          Availability (optional)
        </label>
        <input id="vl-availability" name="availability" className={styles.input} maxLength={500} />
      </div>

      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="vl-boundaries">
          Boundaries / things not wanted (optional)
        </label>
        <textarea id="vl-boundaries" name="boundaries" className={styles.textarea} maxLength={2000} rows={2} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="vl-visibility">
            Visibility
          </label>
          <select id="vl-visibility" name="visibility" className={styles.input} required>
            <option value="PRIVATE">Private draft</option>
            <option value="APPROVED_USERS">Approved users (after review if needed)</option>
            <option value="PUBLIC">Public after steward review</option>
          </select>
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="vl-contact">
            Contact mode
          </label>
          <select id="vl-contact" name="contactMode" className={styles.input} required>
            <option value="PLATFORM_REPLIES">Platform replies only</option>
            <option value="MESSAGE_THREAD_AFTER_ACCEPTANCE">Message thread after acceptance</option>
            <option value="NO_CONTACT">No contact (read-only listing)</option>
          </select>
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="vl-url">
          Safe public link (optional — may require review)
        </label>
        <input id="vl-url" name="safeExternalUrl" type="url" className={styles.input} placeholder="https://..." />
      </div>

      <label className="flex items-start gap-2 font-mono text-xs text-muted-foreground">
        <input type="checkbox" name="consentRelay" required className="mt-1" />
        I consent to safe contact relay through Hades Watch only. I will not post phone numbers, emails, or addresses.
      </label>

      <div className="flex flex-wrap gap-2">
        <CommandButton type="submit" size="sm" disabled={pending}>
          {pending ? "Filing..." : mode === "offer" ? "File Offer Signal" : "File Assistance Signal"}
        </CommandButton>
        <CommandButton type="submit" size="sm" variant="outline" disabled={pending} name="saveDraft" value="on">
          Save Private Draft
        </CommandButton>
        <Link href="/community/volunteer">
          <CommandButton type="button" size="sm" variant="outline">
            Cancel
          </CommandButton>
        </Link>
      </div>
    </form>
  );
}
