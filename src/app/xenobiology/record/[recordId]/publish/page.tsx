import { randomUUID } from "crypto";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { XenobiologyPublishReview } from "@/components/xenobiology/XenobiologyPublishReview";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getActivePublicationForRecord, getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import { XENOBIOME_FORGE_EYEBROW } from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Publication Review",
  robots: { index: false, follow: false },
};

export default async function XenobiologyPublishPage({
  params,
}: {
  params: Promise<{ recordId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { recordId } = await params;
  const record = await getMyXenobiologyRecord(user.id, recordId);
  if (!record) notFound();
  const activePublication = await getActivePublicationForRecord(record.id);
  const idempotencyKey = randomUUID();

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell
        backHref={`/xenobiology/record/${record.id}`}
        backLabel="Field Record"
        currentPath={`/xenobiology/record/${record.id}/publish`}
      >
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="ABOUT TO ENTER COMPENDIUM"
          subtitle="Publication is a deliberate privacy boundary — review what becomes public before you continue."
          intro="Registering discovery and publishing selected fields are explicit. Canceling leaves this record private."
        />

        <section className={`${styles.panel} ${styles.boundaryReviewBanner}`} aria-labelledby="boundary-summary">
          <h2 id="boundary-summary" className={styles.sectionTitle}>
            Consent boundary
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <p className={styles.sectionLabel}>Will become public</p>
              <ul className={styles.boundaryList}>
                <li>Entity type and sealed fingerprint</li>
                <li>Discovery source and first-discovery attribution</li>
                <li>Public title, optional summary, and selected public field note you provide</li>
              </ul>
            </div>
            <div>
              <p className={styles.sectionLabel}>Remains private</p>
              <ul className={styles.boundaryList}>
                <li>Working title (unless you copy it into public fields)</li>
                <li>Private field notes not selected for publication</li>
                <li>Unpublished drafts and Reliquary contents (never accepted here)</li>
              </ul>
            </div>
          </div>
          <p className={`${styles.cardCopy} mt-3`}>
            Withdrawal later removes your observation from normal Compendium browsing but does not erase the
            registry identity or historical first-discovery attribution.
          </p>
          <div className={styles.ctaRow}>
            <Link href={`/xenobiology/record/${record.id}`}>
              <CommandButton>Cancel — keep private</CommandButton>
            </Link>
          </div>
        </section>

        <XenobiologyPublishReview
          record={record}
          activePublication={activePublication}
          idempotencyKey={idempotencyKey}
        />
      </XenobiologyShell>
    </PageShell>
  );
}
