"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  createXenobiologyRecordFormAction,
  type ActionResult,
} from "@/lib/actions/xenobiology";
import { XENOBIology_CATEGORIES } from "@/lib/xenobiology/catalog";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <CommandButton type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save Field Record"}
    </CommandButton>
  );
}

export function XenobiologyRecordCreateForm() {
  const router = useRouter();
  const [state, formAction] = useActionState<
    ActionResult<{ recordId: string }> | null,
    FormData
  >(createXenobiologyRecordFormAction, null);

  useEffect(() => {
    if (state?.ok && state.data?.recordId) {
      router.push(`/xenobiology/record/${state.data.recordId}`);
    }
  }, [state, router]);

  const error = state && !state.ok ? state.error : null;

  return (
    <form action={formAction} className={`${styles.panel} space-y-4`}>
      <div className="space-y-2">
        <Label htmlFor="entityType" className="font-mono text-xs uppercase">
          Record Type
        </Label>
        <select
          id="entityType"
          name="entityType"
          required
          className="min-h-[44px] w-full rounded border border-border bg-background px-3 py-2 font-mono text-sm"
          defaultValue="fauna"
        >
          {XENOBIology_CATEGORIES.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title" className="font-mono text-xs uppercase">
          Working Title
        </Label>
        <Input id="title" name="title" required maxLength={160} autoComplete="off" />
        <p className={styles.cardCopy}>Private working title — does not affect specimen identity.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fieldNotes" className="font-mono text-xs uppercase">
          Private Field Notes
        </Label>
        <textarea
          id="fieldNotes"
          name="fieldNotes"
          rows={8}
          maxLength={50000}
          className="min-h-[120px] w-full rounded border border-border bg-background px-3 py-2 text-sm leading-relaxed"
        />
        <p className={styles.cardCopy}>Journal notes are private and never hashed into specimen fingerprints.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="discoverySource" className="font-mono text-xs uppercase">
          Discovery Source
        </Label>
        <select
          id="discoverySource"
          name="discoverySource"
          className="min-h-[44px] w-full rounded border border-border bg-background px-3 py-2 font-mono text-sm"
          defaultValue="workshop"
        >
          <option value="workshop">Workshop Discovery</option>
          <option value="field_encounter" disabled>
            Field Encounter — verification planned
          </option>
        </select>
      </div>

      <div className={`${styles.panel} ${styles.panelAccent}`}>
        <p className={styles.sectionLabel}>Visibility</p>
        <p className={`${styles.cardCopy} mt-1`}>
          <strong>Private</strong> — fixed for Phase 2. Public and unlisted publishing unlock in a later
          Compendium phase.
        </p>
      </div>

      {error ? <SystemAlert variant="error" title="Save failed" message={error} /> : null}

      <SubmitButton />
    </form>
  );
}
