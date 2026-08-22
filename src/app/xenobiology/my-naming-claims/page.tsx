import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyCanonicalName } from "@/components/xenobiology/XenobiologyCanonicalName";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { entityTypeLabel } from "@/lib/xenobiology/enums";
import { listMyNamingClaims } from "@/lib/xenobiology/naming/queries";
import { NAMING_REJECTION_LABELS } from "@/lib/xenobiology/naming/types";
import { XENOBIOME_FORGE_EYEBROW } from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

function statusLabel(status: string): string {
  switch (status) {
    case "named":
      return "Canonical name accepted";
    case "pending":
      return "Proposal pending review";
    case "rejected":
      return "Last proposal rejected";
    case "withdrawn":
      return "Last proposal withdrawn";
    default:
      return "Unnamed — proposal available";
  }
}

function statusTone(status: string): "public" | "assist" | "private" | "default" | "sealed" {
  switch (status) {
    case "named":
      return "sealed";
    case "pending":
      return "assist";
    case "rejected":
      return "public";
    default:
      return "private";
  }
}

export default async function MyNamingClaimsPage() {
  const user = await requireApprovedAuth();
  const claims = await listMyNamingClaims(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell
        backHref="/xenobiology"
        backLabel="Workshop"
        currentPath="/xenobiology/my-naming-claims"
      >
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="MY NAMING CLAIMS"
          subtitle="First-discoverer naming privilege for registered Compendium identities"
          intro="Canonical naming is a moderated registry operation. Working titles on private records remain separate."
        />

        {claims.length ? (
          <div className={`${styles.grid} mt-6`}>
            {claims.map((claim) => {
              const tone = statusTone(claim.claimStatus);
              return (
                <article key={claim.registryEntryId} className={styles.panel}>
                  <p className={styles.sectionLabel}>{entityTypeLabel(claim.entityType)}</p>
                  <h2 className={styles.cardTitle}>{claim.publicTitle}</h2>
                  <div className={`${styles.stateChip} ${styles[`stateChip_${tone}`]} mt-3`}>
                    <span className={styles.stateChipLabel}>Status</span>
                    <span className={styles.stateChipValue}>{statusLabel(claim.claimStatus)}</span>
                  </div>
                  {claim.actionRequired ? (
                    <p className={styles.privacyCallout}>Action available — propose or revise a canonical name.</p>
                  ) : null}
                  <div className="mt-3">
                    <XenobiologyCanonicalName canonical={claim.canonical} />
                  </div>
                  {claim.pendingProposal ? (
                    <p className={`${styles.cardCopy} text-xs`}>
                      Pending proposal: {claim.pendingProposal.commonName}
                      {claim.pendingProposal.scientificName
                        ? ` · ${claim.pendingProposal.scientificName}`
                        : ""}
                      <br />
                      Submitted {claim.pendingProposal.submittedAt.toLocaleString()}
                    </p>
                  ) : null}
                  {claim.lastRejected ? (
                    <p className={`${styles.cardCopy} text-xs`}>
                      Last rejection category:{" "}
                      {claim.lastRejected.reasonCategory
                        ? (NAMING_REJECTION_LABELS[
                            String(claim.lastRejected.reasonCategory).toLowerCase()
                          ] ?? String(claim.lastRejected.reasonCategory).replace(/_/g, " "))
                        : "Not specified"}
                      {claim.lastRejected.reviewedAt
                        ? ` · ${claim.lastRejected.reviewedAt.toLocaleDateString()}`
                        : null}
                    </p>
                  ) : null}
                  <p className={`${styles.cardCopy} font-mono text-xs`}>{claim.displayFingerprint}</p>
                  <p className={`${styles.cardCopy} text-xs`}>
                    Discovery registered {claim.registeredAt.toLocaleDateString()}
                  </p>
                  <div className={styles.ctaRow}>
                    <Link href={`/xenobiology/discovery/${claim.registryEntryId}/name`}>
                      <CommandButton>
                        {claim.canonical.publicState === "named"
                          ? "Propose rename"
                          : claim.claimStatus === "pending"
                            ? "View proposal"
                            : "Propose name"}
                      </CommandButton>
                    </Link>
                    <Link href={`/compendium/specimen/${claim.fullFingerprint}`}>
                      <CommandButton>View in Compendium</CommandButton>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.zeroState} role="status">
            No published first discoveries eligible for naming yet. Publish a sealed identity from your workshop
            to receive naming privilege.
            <div className="mt-4">
              <Link href="/xenobiology/my-records">
                <CommandButton>Private records</CommandButton>
              </Link>
            </div>
          </div>
        )}
      </XenobiologyShell>
    </PageShell>
  );
}
