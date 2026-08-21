import Link from "next/link";
import { ForgeActionCard } from "@/components/xenobiology/ForgeActionCard";
import { XenobiologyPrivacyPanel } from "@/components/xenobiology/XenobiologyPrivacyPanel";
import { ReliquaryBoundaryNotice } from "@/components/xenobiology/ReliquaryBoundaryNotice";
import { XenobiologyStatusPanel } from "@/components/xenobiology/XenobiologyStatusBadge";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { XENOBIOLOGY_COMPENDIUM_ROUTE } from "@/lib/xenobiology/constants";
import { getForgeTerminalStatuses } from "@/lib/xenobiology/capabilities";

export function XenobiomeForgeDashboard() {
  const statuses = getForgeTerminalStatuses();

  return (
    <>
      <XenobiologyStatusPanel statuses={statuses} />

      <div className={`${styles.grid} mb-6`}>
        <ForgeActionCard
          title="New Field Record"
          description="Begin a specimen, biome, planet, ecosystem, or lineage record."
          statusNote="Record editor foundation — persistence not yet enabled."
          href="/xenobiology/new"
          ctaLabel="Open Record Scaffold"
        />
        <ForgeActionCard
          title="My Field Records"
          description="Private and unlisted Xenobiology records associated with your Hades Watch account will appear here."
          statusNote="Record storage activates in a later Xenobiology phase."
        />
        <ForgeActionCard
          title="Xenobiome Forge Companion"
          description="The Xenobiome Forge companion is designed as an offline-first field terminal. Local projects remain local until you explicitly choose to connect or publish them."
          statusNote="Offline-first companion · local project generation · local field journals · future account synchronization · explicit uploads only · website not required for offline use."
          ctaLabel="Companion Connection — Planned"
          disabled
        />
        <ForgeActionCard
          title="Xenobiology Compendium"
          description="Browse the public archive of registered fauna, flora, biomes, planets, ecosystems, evolutionary clades, and Field Encounters."
          href={XENOBIOLOGY_COMPENDIUM_ROUTE}
          ctaLabel="Enter the Compendium"
        />
        <ForgeActionCard
          title="First Signal Registry"
          description="Future public records will use deterministic specimen fingerprints to establish stable identity independently of names, images, timestamps, or account ownership."
          statusNote="Fingerprint protocol pending implementation."
        />
      </div>

      <XenobiologyPrivacyPanel />
      <ReliquaryBoundaryNotice />

      <p className="mt-6 text-xs text-muted-foreground">
        Companion sync API namespace:{" "}
        <Link href="/api/xenobiology/v1/capabilities" className="text-primary underline-offset-2 hover:underline">
          /api/xenobiology/v1/capabilities
        </Link>
      </p>
    </>
  );
}
