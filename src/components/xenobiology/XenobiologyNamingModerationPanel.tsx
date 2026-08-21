"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  approveNamingProposalAction,
  rejectNamingProposalFormAction,
} from "@/lib/actions/xenobiology-moderation";
import { entityTypeLabel } from "@/lib/xenobiology/enums";
import { NAMING_REJECTION_LABELS } from "@/lib/xenobiology/naming/types";

type QueueItem = Awaited<
  ReturnType<typeof import("@/lib/xenobiology/naming/queries").getNamingModerationQueue>
>[number];

export function XenobiologyNamingModerationPanel({ queue }: { queue: QueueItem[] }) {
  const router = useRouter();

  async function handleApprove(proposalId: string) {
    if (!window.confirm("Approve this canonical naming proposal?")) return;
    const result = await approveNamingProposalAction(proposalId);
    if (result.ok) router.refresh();
    else window.alert(result.error);
  }

  if (!queue.length) {
    return <div className={styles.zeroState}>No proposals in this queue.</div>;
  }

  return (
    <div className="space-y-4">
      {queue.map((item) => (
        <article key={item.id} className={styles.panel}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={styles.sectionLabel}>
                {entityTypeLabel(item.registryEntry.entityType as never)} · PENDING ORACLE REVIEW
              </p>
              <h2 className={styles.cardTitle}>{item.commonName}</h2>
              {item.scientificName ? (
                <p className={`${styles.cardCopy} italic`}>{item.scientificName}</p>
              ) : null}
              {item.pronunciation ? (
                <p className={`${styles.cardCopy} text-xs`}>Pronunciation: {item.pronunciation}</p>
              ) : null}
              <p className={`${styles.cardCopy} font-mono text-xs`}>
                {item.registryEntry.displayFingerprint}
              </p>
              {item.registryEntry.canonicalCommonName ? (
                <p className={styles.cardCopy}>
                  Current canonical: {item.registryEntry.canonicalCommonName}
                </p>
              ) : null}
              {item.proposalNote ? (
                <p className={`${styles.cardCopy} mt-2`}>Moderator note: {item.proposalNote}</p>
              ) : null}
            </div>
            <div className={`${styles.ctaRow} flex-col items-stretch`}>
              <Link href={`/compendium/specimen/${item.registryEntry.fullFingerprint}`}>
                <CommandButton variant="outline">Compendium</CommandButton>
              </Link>
              <CommandButton type="button" onClick={() => handleApprove(item.id)}>
                Approve
              </CommandButton>
            </div>
          </div>
          <RejectForm proposalId={item.id} />
        </article>
      ))}
    </div>
  );
}

function RejectForm({ proposalId }: { proposalId: string }) {
  const bound = rejectNamingProposalFormAction.bind(null, proposalId);
  const [state, formAction] = useActionState(bound, null);

  return (
    <form action={formAction} className="mt-4 space-y-3 border-t border-border pt-4">
      <label className="block text-sm">
        Rejection reason
        <select name="rejectionReason" className="mt-1 w-full rounded border border-border bg-background px-2 py-2 text-sm">
          {Object.entries(NAMING_REJECTION_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Discoverer feedback
        <textarea
          name="rejectionFeedback"
          required
          rows={3}
          maxLength={1000}
          className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-sm">
        Internal moderator note (optional)
        <textarea
          name="internalModeratorNote"
          rows={2}
          maxLength={2000}
          className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
        />
      </label>
      {state && !state.ok ? (
        <SystemAlert variant="error" title="Rejection failed" message={state.error} />
      ) : null}
      <CommandButton type="submit" variant="outline">
        Reject Proposal
      </CommandButton>
    </form>
  );
}
