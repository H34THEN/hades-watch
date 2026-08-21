import Link from "next/link";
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
          description="The Xenobiome Forge companion is an offline-first field terminal. Connect explicitly to synchronize private field records and generator provenance with Hades Watch."
          statusNote={
            connectedCompanionCount > 0
              ? `BRIDGE ONLINE · ${connectedCompanionCount} field terminal${connectedCompanionCount === 1 ? "" : "s"} connected`
              : "BRIDGE ONLINE · No companion field terminals are connected."
          }
          href="/xenobiology/companion"
          ctaLabel="Manage Companion Link"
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
