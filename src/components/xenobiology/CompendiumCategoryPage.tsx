import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { CompendiumPublicationCard } from "@/components/xenobiology/CompendiumPublicationCard";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { getPublicCompendiumRecords } from "@/lib/xenobiology/compendium/queries";
import type { XenobiologyCategoryDefinition } from "@/lib/xenobiology/types";
import { XENOBIOLOGY_COMPENDIUM_ROUTE } from "@/lib/xenobiology/constants";

export async function CompendiumCategoryPage({ category }: { category: XenobiologyCategoryDefinition }) {
  const { items } = await getPublicCompendiumRecords({ entityType: category.slug, limit: 24 });

  return (
    <XenobiologyShell backHref={XENOBIOLOGY_COMPENDIUM_ROUTE} backLabel="Compendium">
      <XenobiologyHeader
        eyebrow="XENOBIOLOGY COMPENDIUM"
        title={category.label.toUpperCase()}
        subtitle={category.singularLabel}
        intro={category.description}
      />

      <section className="space-y-4" aria-labelledby="category-archive">
        <h2 id="category-archive" className={styles.sectionTitle}>
          Public Archive
        </h2>
        {items.length ? (
          <div className={styles.grid}>
            {items.map((item) => (
              <CompendiumPublicationCard key={item.publicationId} item={item} />
            ))}
          </div>
        ) : (
          <div className={styles.zeroState} role="status">
            No public {category.label.toLowerCase()} signals in the Compendium yet.
          </div>
        )}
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
