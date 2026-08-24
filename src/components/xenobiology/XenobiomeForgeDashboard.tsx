import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { ForgeActionCard } from "@/components/xenobiology/ForgeActionCard";
import { XenobiologyPrivacyPanel } from "@/components/xenobiology/XenobiologyPrivacyPanel";
import { ReliquaryBoundaryNotice } from "@/components/xenobiology/ReliquaryBoundaryNotice";
import { XenobiologyStatusPanel } from "@/components/xenobiology/XenobiologyStatusBadge";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { XENOBIOLOGY_COMPENDIUM_ROUTE } from "@/lib/xenobiology/constants";
import { getForgeTerminalStatuses } from "@/lib/xenobiology/capabilities";

export function XenobiomeForgeDashboard({
  connectedCompanionCount = 0,
}: {
  connectedCompanionCount?: number;
}) {
  const statuses = getForgeTerminalStatuses();

  return (
    <>
      <XenobiologyStatusPanel statuses={statuses} />

      <section
        className={`${styles.panel} ${styles.hubPrimary}`}
        aria-labelledby="workshop-primary-heading"
        data-testid="xeno-workshop-primary"
      >
        <p className={styles.sectionLabel}>Primary</p>
        <h2 id="workshop-primary-heading" className={styles.hubPrimaryTitle}>
          Enter the Forge
        </h2>
        <p className={styles.cardCopy}>
          Synthesize fauna, flora, biomes, and worlds with the deterministic engine. Results save as private
          field records — nothing reaches the Compendium until you deliberately publish.
        </p>
        <p className={styles.privacyCallout}>
          Default state: private workshop record · unsealed · not published
        </p>
        <div className={styles.ctaRow}>
          <Link href="/xenobiology/generate">
            <CommandButton>Start synthesis</CommandButton>
          </Link>
          <Link href="/xenobiology/new">
            <CommandButton>Blank field record</CommandButton>
          </Link>
        </div>
        <p className={`${styles.cardCopy} mt-3`}>
          Authoritative generation lives in the synthesis engine. EID0LON remains optional assistance and never
          publishes on its own.
        </p>
      </section>

      <div className={styles.hubSecondaryGrid}>
        <ForgeActionCard
          title="Compendium"
          description="Browse published discoveries and public provenance across the Underwatch archive."
          href={XENOBIOLOGY_COMPENDIUM_ROUTE}
          ctaLabel="Open Compendium"
        />
        <ForgeActionCard
          title="Private Records"
          description="Reopen your saved workshop work — edit notes, seal identity when ready, and continue research."
          href="/xenobiology/my-records"
          ctaLabel="Continue private work"
        />
      </div>

      <p className={`${styles.sectionLabel} mb-2`}>Utility</p>
      <div className={styles.hubUtilityGrid}>
        <article className={`${styles.panel} ${styles.hubUtilityPanel}`}>
          <h2 className={styles.cardTitle}>Field Uplink</h2>
          <p className={styles.cardCopy}>
            Optional companion terminals for private field sync. Not required for creation, sealing, naming, or
            publication on the website.
          </p>
          <p className={`${styles.cardCopy} mt-2 italic`}>
            {connectedCompanionCount > 0
              ? `${connectedCompanionCount} terminal${connectedCompanionCount === 1 ? "" : "s"} connected`
              : "No field terminals connected"}
          </p>
          <div className={styles.ctaRow}>
            <Link href="/xenobiology/companion" className="text-sm underline-offset-2 hover:underline">
              Manage uplink
            </Link>
          </div>
        </article>
        <article className={`${styles.panel} ${styles.hubUtilityPanel}`}>
          <h2 className={styles.cardTitle}>Naming Claims</h2>
          <p className={styles.cardCopy}>
            First-discoverer naming privilege after registry identity exists. Separate from working titles.
          </p>
          <div className={styles.ctaRow}>
            <Link href="/xenobiology/my-naming-claims" className="text-sm underline-offset-2 hover:underline">
              Open naming claims
            </Link>
          </div>
        </article>
        <article className={`${styles.panel} ${styles.hubUtilityPanel}`}>
          <h2 className={styles.cardTitle}>Consult EID0LON</h2>
          <p className={styles.cardCopy}>
            Assistive interpretation and recipe ideation. Does not seal identity, publish, or assign canonical
            names.
          </p>
          <div className={styles.ctaRow}>
            <Link
              href="/arcane-tools/eidolon?agent=underwatch.xenobiologist.v2"
              className="text-sm underline-offset-2 hover:underline"
            >
              Open Xenobiologist
            </Link>
          </div>
        </article>
      </div>

      <XenobiologyPrivacyPanel />
      <ReliquaryBoundaryNotice />
    </>
  );
}
