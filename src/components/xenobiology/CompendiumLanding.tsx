import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { CompendiumBrowseControls } from "@/components/xenobiology/CompendiumBrowseControls";
import { CompendiumCategoryCard } from "@/components/xenobiology/CompendiumCategoryCard";
import { CompendiumPublicationCard } from "@/components/xenobiology/CompendiumPublicationCard";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { XENOBIology_CATEGORIES } from "@/lib/xenobiology/catalog";
import {
  XENOBIOLOGY_ATTRIBUTION_LINE,
  XENOBIOLOGY_COMPENDIUM_ROUTE,
  XENOBIOLOGY_IDENTITY_LINE,
} from "@/lib/xenobiology/constants";
import {
  countPublishedObservations,
  getDiscovererSummaries,
  getLatestFirstDiscoveries,
  getPublicCompendiumRecords,
  type CompendiumNamingFilter,
} from "@/lib/xenobiology/compendium/queries";
import { toPublicCompendiumCardView, toPublicDiscovererView } from "@/lib/xenobiology/compendium/public-view";
import {
  getRecentlyNamedDiscoveries,
  getUnnamedPublicDiscoveries,
} from "@/lib/xenobiology/naming/queries";

function parseNaming(value: string | undefined): CompendiumNamingFilter {
  if (value === "named" || value === "unnamed" || value === "pending") return value;
  return "all";
}

export async function CompendiumLanding({
  q = "",
  naming = "all",
}: {
  q?: string;
  naming?: string;
}) {
  const namingFilter = parseNaming(naming);
  const hasBrowseQuery = Boolean(q.trim()) || namingFilter !== "all";

  const [recentSignals, latestDiscoveries, discoverers, unnamed, recentlyNamed, publishedCount, browseResult] =
    await Promise.all([
      getPublicCompendiumRecords({ limit: 6 }),
      getLatestFirstDiscoveries(6),
      getDiscovererSummaries(8),
      getUnnamedPublicDiscoveries(6),
      getRecentlyNamedDiscoveries(6),
      countPublishedObservations(),
      hasBrowseQuery
        ? getPublicCompendiumRecords({ limit: 24, q, naming: namingFilter })
        : Promise.resolve(null),
    ]);

  return (
    <XenobiologyShell
      backHref="/mmo"
      backLabel="MMO Hub"
      secondaryHref="/xenobiology"
      secondaryLabel="Workshop"
      currentPath={XENOBIOLOGY_COMPENDIUM_ROUTE}
      showWorkshopNav
    >
      <XenobiologyHeader
        eyebrow="UNDERWATCH ARCHIVE"
        title="XENOBIOLOGY COMPENDIUM"
        subtitle="Public discovery archive"
        intro="The public scientific record of sealed identities and deliberately published observations. Private workshop notes never appear here."
      />

      <section className={`${styles.panel} ${styles.archiveHero}`} aria-labelledby="archive-identity">
        <p className={styles.sectionLabel}>Public archive</p>
        <h2 id="archive-identity" className={styles.hubPrimaryTitle}>
          What was discovered here
        </h2>
        <p className={styles.cardCopy}>
          Browse classified xenobiology signals — fauna, flora, biomes, planets, ecosystems, and clades —
          with sealed identity, discoverer attribution, and canonical naming when approved.
        </p>
        <p className={styles.privacyCallout}>
          {publishedCount === 0
            ? "No published observations yet — the archive is ready for first signals."
            : `${publishedCount} published observation${publishedCount === 1 ? "" : "s"} currently in the Compendium.`}
        </p>
        <p className={`${styles.attribution} mt-3`}>{XENOBIOLOGY_ATTRIBUTION_LINE}</p>
        <p className={styles.attribution}>{XENOBIOLOGY_IDENTITY_LINE}</p>
      </section>

      <div className="my-6">
        <CompendiumBrowseControls q={q} naming={namingFilter} />
      </div>

      {browseResult ? (
        <section className="my-8 space-y-4" aria-labelledby="browse-results">
          <h2 id="browse-results" className={styles.sectionTitle}>
            Browse results
          </h2>
          {browseResult.items.length ? (
            <div className={styles.grid}>
              {browseResult.items.map((item) => (
                <CompendiumPublicationCard
                  key={item.publicationId}
                  item={toPublicCompendiumCardView(item)}
                />
              ))}
            </div>
          ) : (
            <div className={styles.zeroState} role="status">
              No public discoveries match this search or filter.
            </div>
          )}
          {browseResult.nextCursor ? (
            <p className="text-xs text-muted-foreground">
              Showing first page. Refine search or open a classification for continued browsing.
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="my-8 space-y-4" aria-labelledby="classifications">
        <h2 id="classifications" className={styles.sectionTitle}>
          Classifications
        </h2>
        <p className={styles.cardCopy}>Enter the archive by scientific class.</p>
        <div className={styles.grid}>
          {XENOBIology_CATEGORIES.map((category) => (
            <CompendiumCategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </section>

      <section className="my-8 space-y-4" aria-labelledby="latest-discoveries">
        <h2 id="latest-discoveries" className={styles.sectionTitle}>
          Latest discoveries
        </h2>
        {latestDiscoveries.length ? (
          <div className={styles.grid}>
            {latestDiscoveries.map((item) => (
              <CompendiumPublicationCard
                key={item.publicationId}
                item={toPublicCompendiumCardView(item)}
              />
            ))}
          </div>
        ) : (
          <div className={styles.zeroState} role="status">
            No first-discovery registrations yet.
          </div>
        )}
      </section>

      <section className="my-8 space-y-4" aria-labelledby="recent-signals">
        <h2 id="recent-signals" className={styles.sectionTitle}>
          Recent publications
        </h2>
        {recentSignals.items.length ? (
          <div className={styles.grid}>
            {recentSignals.items.map((item) => (
              <CompendiumPublicationCard
                key={item.publicationId}
                item={toPublicCompendiumCardView(item)}
              />
            ))}
          </div>
        ) : (
          <div className={styles.zeroState} role="status">
            No published observations yet.
          </div>
        )}
      </section>

      <section className={`${styles.panel} my-8`} aria-labelledby="unnamed-discoveries">
        <h2 id="unnamed-discoveries" className={styles.sectionTitle}>
          Unnamed discoveries
        </h2>
        <p className={styles.cardCopy}>Sealed identities awaiting a moderated canonical name.</p>
        {unnamed.length ? (
          <ul className="mt-4 space-y-3">
            {unnamed.map((item) => (
              <li key={item.registryEntryId} className="text-sm">
                <Link href={`/compendium/specimen/${item.fullFingerprint}`} className="underline">
                  Unnamed Signal — {item.publicTitle}
                </Link>
                <span className="ml-2 font-mono text-xs text-muted-foreground">{item.displayFingerprint}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.cardCopy}>No unnamed published signals at this time.</p>
        )}
      </section>

      <section className="my-8 space-y-4" aria-labelledby="recently-named">
        <h2 id="recently-named" className={styles.sectionTitle}>
          Recently named
        </h2>
        {recentlyNamed.length ? (
          <ul className="space-y-2">
            {recentlyNamed.map((item) => (
              <li key={item.registryEntryId} className={styles.panel}>
                <Link href={`/compendium/specimen/${item.fullFingerprint}`} className="font-mono text-sm underline">
                  {item.commonName}
                </Link>
                <p className={`${styles.cardCopy} text-xs`}>
                  Named {item.effectiveAt.toLocaleDateString()} · {item.displayFingerprint}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.zeroState} role="status">
            No approved canonical names yet.
          </div>
        )}
      </section>

      <section className="my-8 space-y-4" aria-labelledby="discoverers">
        <h2 id="discoverers" className={styles.sectionTitle}>
          Discoverers
        </h2>
        {discoverers.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {discoverers.map((discoverer) => {
              const publicDiscoverer = toPublicDiscovererView(discoverer);
              return (
                <li key={`${publicDiscoverer?.displayName}-${discoverer.firstRegisteredAt.toISOString()}`} className={styles.panel}>
                  {publicDiscoverer?.profileHref ? (
                    <Link href={publicDiscoverer.profileHref} className="font-mono text-sm uppercase underline">
                      {publicDiscoverer.displayName}
                    </Link>
                  ) : (
                    <span className="font-mono text-sm uppercase">{publicDiscoverer?.displayName}</span>
                  )}
                  <p className={`${styles.cardCopy} text-xs`}>
                    First registration {discoverer.firstRegisteredAt.toLocaleDateString()}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.zeroState} role="status">
            Discoverer attribution will appear after the first registrations.
          </div>
        )}
      </section>

      <div className={`${styles.ctaRow} mt-6`}>
        <Link href="/xenobiology">
          <CommandButton>Enter workshop</CommandButton>
        </Link>
      </div>
    </XenobiologyShell>
  );
}
