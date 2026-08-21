import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  XENOBIOME_FORGE_EYEBROW,
  XENOBIOME_FORGE_ROUTE,
  XENOBIOLOGY_COMPENDIUM_ROUTE,
} from "@/lib/xenobiology/constants";

export const metadata = {
  title: "New Field Record",
  description: "Xenobiome Forge record editor foundation — persistence not yet enabled.",
  robots: { index: false, follow: false },
};

export default async function XenobiologyNewRecordPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref={XENOBIOME_FORGE_ROUTE} backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="NEW FIELD RECORD"
          subtitle="Record editor foundation"
          intro="This scaffold defines the future field-record workflow. Persistence, fingerprints, and Compendium publishing are not enabled in Phase 1."
        />

        <section className={styles.panel} aria-labelledby="record-scaffold-notice">
          <h2 id="record-scaffold-notice" className={styles.cardTitle}>
            Persistence not yet enabled
          </h2>
          <p className={styles.cardCopy}>
            Do not enter sensitive material expecting it to be saved. Record storage, specimen
            fingerprints, and publication controls arrive in a later Xenobiology phase.
          </p>
          <div className={styles.zeroState} role="status">
            Record editor foundation — persistence not yet enabled.
          </div>
        </section>

        <div className={`${styles.ctaRow} mt-6`}>
          <Link href={XENOBIOME_FORGE_ROUTE}>
            <CommandButton variant="outline">Back to Forge</CommandButton>
          </Link>
          <Link href={XENOBIOLOGY_COMPENDIUM_ROUTE}>
            <CommandButton variant="outline">View Compendium</CommandButton>
          </Link>
        </div>
      </XenobiologyShell>
    </PageShell>
  );
}
