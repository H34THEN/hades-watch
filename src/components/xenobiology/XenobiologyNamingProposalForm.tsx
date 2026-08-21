"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  submitNamingProposalFormAction,
  type ActionResult,
} from "@/lib/actions/xenobiology-naming";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <CommandButton type="submit" disabled={pending}>
      {pending ? "Submitting…" : label}
    </CommandButton>
  );
}

export function XenobiologyNamingProposalForm({
  registryEntryId,
  hasCanonicalName,
}: {
  registryEntryId: string;
  hasCanonicalName: boolean;
}) {
  const bound = submitNamingProposalFormAction.bind(null, registryEntryId);
  const [state, formAction] = useActionState<
    ActionResult<{ proposalId: string; collisionCount: number }> | null,
    FormData
  >(bound, null);

  if (state?.ok) {
    return (
      <SystemAlert
        variant="success"
        title="Proposal submitted"
        message="Your canonical name proposal is pending Oracle review."
      />
    );
  }

  return (
    <form action={formAction} className={`${styles.panel} space-y-4`}>
      <p className="text-sm text-muted-foreground">
        Naming privilege allows the first discoverer to propose how this identity is cataloged in the
        Compendium. All canonical names remain subject to moderation. A canonical name does not alter
        the specimen fingerprint.
      </p>
      <div className="space-y-2">
        <Label htmlFor="commonName">Common Name</Label>
        <Input id="commonName" name="commonName" required minLength={2} maxLength={80} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="scientificName">Scientific-style Name (optional)</Label>
        <Input id="scientificName" name="scientificName" maxLength={120} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="pronunciation">Pronunciation (optional)</Label>
        <Input id="pronunciation" name="pronunciation" maxLength={160} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="proposalNote">Proposal Note for Moderators (optional)</Label>
        <textarea
          id="proposalNote"
          name="proposalNote"
          rows={4}
          maxLength={1000}
          className="min-h-[96px] w-full rounded border border-border bg-background px-3 py-2 text-sm"
        />
      </div>
      {state && !state.ok ? (
        <SystemAlert variant="error" title="Submission failed" message={state.error} />
      ) : null}
      <SubmitButton label={hasCanonicalName ? "Propose Canonical Rename" : "Submit Canonical Name Proposal"} />
    </form>
  );
}
