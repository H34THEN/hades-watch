"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { Label } from "@/components/ui/label";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { XenobiologyIdentityEditor } from "@/components/xenobiology/XenobiologyIdentityEditor";
import {
  archiveXenobiologyRecordAction,
  deleteXenobiologyRecordAction,
  updateXenobiologyRecordFormAction,
  withdrawXenobiologyPublicationAction,
  type ActionResult,
} from "@/lib/actions/xenobiology";
import {
  discoverySourceFromPrisma,
  entityTypeFromPrisma,
  entityTypeLabel,
  visibilityFromPrisma,
} from "@/lib/xenobiology/enums";
import type { XenobiologyRecord } from "@/generated/prisma/client";

const fieldControlClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <CommandButton type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save Changes"}
    </CommandButton>
  );
}

export function XenobiologyRecordDetailForm({
  record,
  hasActivePublication,
}: {
  record: XenobiologyRecord;
  hasActivePublication: boolean;
}) {
  const router = useRouter();
  const entityType = entityTypeFromPrisma(record.entityType);
  const boundUpdate = updateXenobiologyRecordFormAction.bind(null, record.id);
  const [state, formAction] = useActionState<ActionResult | null, FormData>(boundUpdate, null);
  const error = state && !state.ok ? state.error : null;

  async function handleArchive() {
    const result = await archiveXenobiologyRecordAction(record.id);
    if (result.ok) router.push("/xenobiology/my-records");
  }

  async function handleDelete() {
    if (!window.confirm("Delete this field record? This removes it from your active list.")) return;
    const result = await deleteXenobiologyRecordAction(record.id);
    if (result.ok) router.push("/xenobiology/my-records");
  }

  async function handleWithdraw() {
    if (
      !window.confirm(
        "Withdraw from Compendium? This removes your public observation from normal Compendium browsing. It does not erase the canonical registry identity or historical first-discovery attribution.",
      )
    ) {
      return;
    }
    const result = await withdrawXenobiologyPublicationAction(record.id);
    if (result.ok) router.refresh();
  }

  return (
    <div className="space-y-6">
      <section className={styles.panel}>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className={styles.sectionLabel}>Entity Type</dt>
            <dd className="mt-1">{entityTypeLabel(entityType)}</dd>
          </div>
          <div>
            <dt className={styles.sectionLabel}>Visibility</dt>
            <dd className="mt-1 capitalize">{visibilityFromPrisma(record.visibility)}</dd>
          </div>
          <div>
            <dt className={styles.sectionLabel}>Discovery Source</dt>
            <dd className="mt-1 capitalize">{discoverySourceFromPrisma(record.discoverySource).replace("_", " ")}</dd>
          </div>
          <div>
            <dt className={styles.sectionLabel}>Specimen Identity</dt>
            <dd className="mt-1 font-mono text-xs">
              {record.displayFingerprint ?? "Identity not yet sealed"}
            </dd>
          </div>
          <div>
            <dt className={styles.sectionLabel}>Created</dt>
            <dd className="mt-1">{record.createdAt.toLocaleString()}</dd>
          </div>
          <div>
            <dt className={styles.sectionLabel}>Updated</dt>
            <dd className="mt-1">{record.updatedAt.toLocaleString()}</dd>
          </div>
        </dl>
      </section>

      <XenobiologyIdentityEditor record={record} />

      <form action={formAction} className={`${styles.panel} space-y-4`}>
        <div className="space-y-2">
          <Label htmlFor="title" className="font-mono text-xs uppercase">
            Working Title
          </Label>
          <input
            key={`title:${record.title}`}
            id="title"
            name="title"
            required
            maxLength={160}
            defaultValue={record.title}
            className={fieldControlClassName}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fieldNotes" className="font-mono text-xs uppercase">
            Private Field Notes
          </Label>
          <textarea
            id="fieldNotes"
            name="fieldNotes"
            rows={10}
            maxLength={50000}
            defaultValue={record.fieldNotes}
            className="min-h-[160px] w-full rounded border border-border bg-background px-3 py-2 text-sm leading-relaxed"
          />
        </div>
        {error ? <SystemAlert variant="error" title="Save failed" message={error} /> : null}
        <SaveButton />
      </form>

      <div className={`${styles.ctaRow} flex-wrap`}>
        {hasActivePublication ? (
          <CommandButton type="button" onClick={handleWithdraw}>
            Withdraw from Compendium
          </CommandButton>
        ) : null}
        <CommandButton href="/xenobiology/my-records">Private records</CommandButton>
        <CommandButton type="button" onClick={handleArchive}>
          Archive record
        </CommandButton>
        <CommandButton type="button" onClick={handleDelete}>
          Delete record
        </CommandButton>
      </div>
    </div>
  );
}
