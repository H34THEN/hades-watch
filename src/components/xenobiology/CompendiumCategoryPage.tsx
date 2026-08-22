import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { CompendiumBrowseControls } from "@/components/xenobiology/CompendiumBrowseControls";
import { CompendiumPublicationCard } from "@/components/xenobiology/CompendiumPublicationCard";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  getPublicCompendiumRecords,
  type CompendiumNamingFilter,
} from "@/lib/xenobiology/compendium/queries";
import { toPublicCompendiumCardView } from "@/lib/xenobiology/compendium/public-view";
import type { XenobiologyCategoryDefinition } from "@/lib/xenobiology/types";
import { XENOBIOLOGY_COMPENDIUM_ROUTE } from "@/lib/xenobiology/constants";

function parseNaming(value: string | undefined): CompendiumNamingFilter {
  if (value === "named" || value === "unnamed" || value === "pending") return value;
  return "all";
}

export async function CompendiumCategoryPage({
  category,
  q = "",
  naming = "all",
  cursor,
}: {
  category: XenobiologyCategoryDefinition;
  q?: string;
  naming?: string;
  cursor?: string;
}) {
  const namingFilter = parseNaming(naming);
  const { items, nextCursor } = await getPublicCompendiumRecords({
    entityType: category.slug,
    limit: 24,
    q,
    naming: namingFilter,
    cursor,
  });

  const nextHref = nextCursor
    ? `${category.route}?${new URLSearchParams({
        ...(q ? { q } : {}),
        ...(namingFilter !== "all" ? { naming: namingFilter } : {}),
        cursor: nextCursor,
      }).toString()}`
    : null;

  return (
    <XenobiologyShell
      backHref={XENOBIOLOGY_COMPENDIUM_ROUTE}
      backLabel="Compendium"
      currentPath={category.route}
      showWorkshopNav
    >
      <XenobiologyHeader
        eyebrow="XENOBIOLOGY COMPENDIUM"
        title={category.label.toUpperCase()}
        subtitle="Public discovery archive"
        intro={category.description}
      />

      <div className="mb-6">
        <CompendiumBrowseControls
          q={q}
          naming={namingFilter}
          entityType={category.slug}
          actionPath={category.route}
        />
      </div>

      <section className="space-y-4" aria-labelledby="category-archive">
        <h2 id="category-archive" className={styles.sectionTitle}>
          Public archive
        </h2>
        {items.length ? (
          <div className={styles.grid}>
            {items.map((item) => (
              <CompendiumPublicationCard
                key={item.publicationId}
                item={toPublicCompendiumCardView(item)}
              />
            ))}
          </div>
        ) : (
          <div className={styles.zeroState} role="status">
            No public {category.label.toLowerCase()} signals match this view.
          </div>
        )}
      </section>

      <div className={`${styles.ctaRow} mt-6`}>
        {nextHref ? (
          <Link href={nextHref}>
            <CommandButton>Load more</CommandButton>
          </Link>
        ) : null}
        <Link href={XENOBIOLOGY_COMPENDIUM_ROUTE}>
          <CommandButton>Back to Compendium</CommandButton>
        </Link>
        <Link href="/xenobiology">
          <CommandButton>Workshop</CommandButton>
        </Link>
      </div>
    </XenobiologyShell>
  );
}
