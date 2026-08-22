import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  XenobiologyCanonicalName,
  XenobiologyDiscovererAttribution,
} from "@/components/xenobiology/XenobiologyCanonicalName";
import { XenobiologyNamingProposalForm } from "@/components/xenobiology/XenobiologyNamingProposalForm";
import { WithdrawNamingProposalButton } from "@/components/xenobiology/WithdrawNamingProposalButton";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { entityTypeLabel } from "@/lib/xenobiology/enums";
import { NAMING_REJECTION_LABELS } from "@/lib/xenobiology/naming/types";
import { getNamingContextForRegistry } from "@/lib/xenobiology/naming/queries";
import { XENOBIOME_FORGE_EYEBROW } from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

export default async function XenobiologyNamingPage({
  params,
}: {
  params: Promise<{ registryEntryId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { registryEntryId } = await params;
  const context = await getNamingContextForRegistry(registryEntryId, user.id);
  if (!context) notFound();

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref="/xenobiology/my-naming-claims" backLabel="My Naming Claims">
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="CANONICAL NAME PROPOSAL"
          subtitle={`${entityTypeLabel(context.entityType)} · ${context.displayFingerprint}`}
          intro="Canonical naming is a moderated registry operation for sealed, registered identities — not a working-title rename. Display labels on private records remain separate."
        />

        <section className={`${styles.panel} my-6 space-y-4`}>
          <XenobiologyCanonicalName canonical={context.canonical} />
          {context.discoverer ? (
            <XenobiologyDiscovererAttribution
              displayName={context.discoverer.displayName}
              profileHref={context.discoverer.profileHref}
            />
          ) : null}
          <p className={`${styles.cardCopy} font-mono text-xs`}>{context.fullFingerprint}</p>
        </section>

        {!context.eligible ? (
          <section className={styles.panel}>
            <p className={styles.cardCopy}>
              Only the first discoverer may submit canonical naming proposals for this registry identity.
            </p>
          </section>
        ) : null}

        {context.pendingProposal ? (
          <section className={`${styles.panel} space-y-3`}>
            <h2 className={styles.sectionTitle}>Pending Oracle Review</h2>
            <p className={styles.cardCopy}>A naming proposal is already under review for this identity.</p>
            {context.viewerProposal ? (
              <WithdrawNamingProposalButton proposalId={context.viewerProposal.id} />
            ) : null}
          </section>
        ) : null}

        {context.lastRejected ? (
          <section className={`${styles.panelWarning} ${styles.panel} space-y-2`}>
            <h2 className={styles.sectionTitle}>Previous Proposal Rejected</h2>
            <p className={styles.cardCopy}>
              {context.lastRejected.rejectionReason
                ? NAMING_REJECTION_LABELS[context.lastRejected.rejectionReason]
                : "Rejected"}
              {context.lastRejected.rejectionFeedback
                ? ` — ${context.lastRejected.rejectionFeedback}`
                : null}
            </p>
          </section>
        ) : null}

        {context.eligible && !context.pendingProposal ? (
          <XenobiologyNamingProposalForm
            registryEntryId={registryEntryId}
            hasCanonicalName={Boolean(context.canonical.commonName)}
          />
        ) : null}

        {context.nameHistory.length ? (
          <section className="my-6 space-y-3">
            <h2 className={styles.sectionTitle}>Name History</h2>
            <ul className="space-y-2">
              {context.nameHistory.map((entry) => (
                <li key={entry.id} className={styles.panel}>
                  <p className="font-mono text-sm">{entry.commonName}</p>
                  {entry.scientificName ? (
                    <p className={`${styles.cardCopy} italic`}>{entry.scientificName}</p>
                  ) : null}
                  <p className={`${styles.cardCopy} text-xs`}>
                    Effective {entry.effectiveAt.toLocaleDateString()}
                    {entry.supersededAt ? ` · Superseded ${entry.supersededAt.toLocaleDateString()}` : " · Current"}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className={styles.ctaRow}>
          <Link href={`/compendium/specimen/${context.fullFingerprint}`}>
            <CommandButton variant="outline">View Compendium Record</CommandButton>
          </Link>
        </div>
      </XenobiologyShell>
    </PageShell>
  );
}
