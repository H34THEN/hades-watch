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
          title="Synthesis Engine"
          description="Generate reproducible worlds, biomes, organisms, ecosystems, and evolutionary branches from deterministic field recipes."
          href="/xenobiology/generate"
          ctaLabel="Open Synthesis Engine"
          statusNote="ONLINE — deterministic procedural xenobiology laboratory."
        />
        <ForgeActionCard
          title="New Field Record"
          description="Begin a specimen, biome, planet, ecosystem, or lineage record."
          href="/xenobiology/new"
          ctaLabel="Create Field Record"
        />
        <ForgeActionCard
          title="My Field Records"
          description="Private and unlisted Xenobiology records associated with your Hades Watch account will appear here."
          href="/xenobiology/my-records"
          ctaLabel="Open My Records"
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
          title="My Naming Claims"
          description="Review first-discoverer naming privilege and submit canonical name proposals for registered Compendium identities."
          href="/xenobiology/my-naming-claims"
          ctaLabel="Open My Naming Claims"
        />
        <ForgeActionCard
          title="First Signal Registry"
          description="Deterministic specimen fingerprints establish stable identity. First-discoverer naming proposals are moderated separately from identity."
          statusNote="Registry and publication online — canonical naming online."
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
