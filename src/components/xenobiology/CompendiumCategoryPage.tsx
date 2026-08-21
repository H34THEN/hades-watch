import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import type { XenobiologyCategoryDefinition } from "@/lib/xenobiology/types";
import { XENOBIOLOGY_COMPENDIUM_ROUTE } from "@/lib/xenobiology/constants";

export function CompendiumCategoryPage({ category }: { category: XenobiologyCategoryDefinition }) {
  return (
    <XenobiologyShell backHref={XENOBIOLOGY_COMPENDIUM_ROUTE} backLabel="Compendium">
      <XenobiologyHeader
        eyebrow="XENOBIOLOGY COMPENDIUM"
        title={category.label.toUpperCase()}
        subtitle={category.singularLabel}
        intro={category.description}
      />

      <section className={styles.panel} aria-labelledby="category-archive-status">
        <h2 id="category-archive-status" className={styles.sectionLabel}>
          Archive Status
        </h2>
        <p className={`${styles.cardCopy} mt-2`}>Registry data is not active yet for this category.</p>
        <div className={styles.zeroState} role="status">
          No public signals have entered this archive yet.
        </div>
      </section>

      <div className={`${styles.ctaRow} mt-6`}>
        <Link href={XENOBIOLOGY_COMPENDIUM_ROUTE}>
          <CommandButton variant="outline">Back to Compendium</CommandButton>
        </Link>
        <Link href="/xenobiology">
          <CommandButton variant="outline">Xenobiome Forge</CommandButton>
        </Link>
      </div>
    </XenobiologyShell>
  );
}
