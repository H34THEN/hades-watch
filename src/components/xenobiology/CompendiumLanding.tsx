import Link from "next/link";
import { CompendiumCategoryCard } from "@/components/xenobiology/CompendiumCategoryCard";
import { ForgeActionCard } from "@/components/xenobiology/ForgeActionCard";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { XENOBIology_CATEGORIES } from "@/lib/xenobiology/catalog";
import {
  XENOBIOLOGY_ATTRIBUTION_LINE,
  XENOBIOLOGY_COMPENDIUM_INTRO,
  XENOBIOLOGY_COMPENDIUM_SUBTITLE,
  XENOBIOLOGY_COMPENDIUM_TITLE,
  XENOBIOLOGY_IDENTITY_LINE,
  XENOBIOME_FORGE_ROUTE,
} from "@/lib/xenobiology/constants";

export function CompendiumLanding() {
  return (
    <XenobiologyShell
      backHref="/mmo"
      backLabel="MMO Hub"
      secondaryHref={XENOBIOME_FORGE_ROUTE}
      secondaryLabel="Xenobiome Forge"
    >
      <XenobiologyHeader
        eyebrow="UNDERWATCH ARCHIVE"
        title={XENOBIOLOGY_COMPENDIUM_TITLE}
        subtitle={XENOBIOLOGY_COMPENDIUM_SUBTITLE}
        intro={XENOBIOLOGY_COMPENDIUM_INTRO}
      />

      <p className={styles.attribution}>{XENOBIOLOGY_ATTRIBUTION_LINE}</p>
      <p className={styles.attribution}>{XENOBIOLOGY_IDENTITY_LINE}</p>

      <section className="my-8" aria-labelledby="compendium-categories">
        <h2 id="compendium-categories" className={styles.sectionLabel}>
          Archive Categories
        </h2>
        <div className={`${styles.grid} mt-4`}>
          {XENOBIology_CATEGORIES.map((category) => (
            <CompendiumCategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </section>

      <section className={`${styles.grid} mb-6`} aria-labelledby="compendium-secondary">
        <h2 id="compendium-secondary" className="sr-only">
          Compendium registry sections
        </h2>
        <ForgeActionCard
          title="Latest Discoveries"
          description="Recently registered public Xenobiology signals will appear here."
          statusNote="Registry not yet active."
        />
        <ForgeActionCard
          title="Unnamed Discoveries"
          description="Signals awaiting public naming will appear here."
          statusNote="Naming system not yet active."
        />
        <ForgeActionCard
          title="Field Encounters"
          description="Future Hades Watch encounters may carry server-verifiable discovery provenance."
          statusNote="Verification protocol planned."
        />
        <ForgeActionCard
          title="Workshop Discoveries"
          description="Records created through Xenobiome Forge generation and field-journal workflows."
          statusNote="Archive pending."
        />
        <ForgeActionCard
          title="Discoverers"
          description="Public attribution will connect approved discoveries to Hades Watch dossiers."
          statusNote="Discoverer registry not yet active."
        />
      </section>

      <p className="text-sm text-muted-foreground">
        Prepare records in the{" "}
        <Link href={XENOBIOME_FORGE_ROUTE} className="text-primary underline-offset-2 hover:underline">
          Xenobiome Forge
        </Link>
        . Private field records are now supported. Public registry publication has not opened yet. Nothing becomes
        public without an explicit publish action.
      </p>
    </XenobiologyShell>
  );
}
