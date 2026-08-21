import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { CompendiumPublicationCard } from "@/components/xenobiology/CompendiumPublicationCard";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  XENOBIOLOGY_ATTRIBUTION_LINE,
  XENOBIOLOGY_COMPENDIUM_ROUTE,
  XENOBIOLOGY_IDENTITY_LINE,
} from "@/lib/xenobiology/constants";
import {
  getDiscovererSummaries,
  getLatestFirstDiscoveries,
  getPublicCompendiumRecords,
} from "@/lib/xenobiology/compendium/queries";

export async function CompendiumLanding() {
  const [recentSignals, latestDiscoveries, discoverers] = await Promise.all([
    getPublicCompendiumRecords({ limit: 6 }),
    getLatestFirstDiscoveries(6),
    getDiscovererSummaries(8),
  ]);

  return (
    <XenobiologyShell backHref="/mmo" backLabel="MMO Hub" secondaryHref="/xenobiology" secondaryLabel="Xenobiome Forge">
      <XenobiologyHeader
        eyebrow="UNDERWATCH ARCHIVE"
        title="XENOBIOLOGY COMPENDIUM"
        subtitle="Public archive of registered xenobiological signals"
        intro="Only explicitly published observations appear here. Private field notes never enter the Compendium."
      />

      <p className={styles.attribution}>{XENOBIOLOGY_ATTRIBUTION_LINE}</p>
      <p className={styles.attribution}>{XENOBIOLOGY_IDENTITY_LINE}</p>

      <section className="my-8 space-y-4" aria-labelledby="latest-discoveries">
        <h2 id="latest-discoveries" className={styles.sectionTitle}>
          Latest Discoveries
        </h2>
        {latestDiscoveries.length ? (
          <div className={styles.grid}>
            {latestDiscoveries.map((item) => (
              <CompendiumPublicationCard key={item.publicationId} item={item} />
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
          Recent Signals
        </h2>
        {recentSignals.items.length ? (
          <div className={styles.grid}>
            {recentSignals.items.map((item) => (
              <CompendiumPublicationCard key={item.publicationId} item={item} />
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
          Unnamed Discoveries
        </h2>
        <p className={styles.cardCopy}>Naming registry not yet active.</p>
      </section>

      <section className={`${styles.panel} my-8`} aria-labelledby="field-encounters">
        <h2 id="field-encounters" className={styles.sectionTitle}>
          Field Encounters
        </h2>
        <p className={styles.cardCopy}>Verification protocol planned. No verified Field Encounter records yet.</p>
      </section>

      <section className="my-8 space-y-4" aria-labelledby="discoverers">
        <h2 id="discoverers" className={styles.sectionTitle}>
          Discoverers
        </h2>
        {discoverers.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {discoverers.map((discoverer) => (
              <li key={discoverer.userId} className={styles.panel}>
                {discoverer.profileHref ? (
                  <Link href={discoverer.profileHref} className="font-mono text-sm uppercase underline">
                    {discoverer.displayName}
                  </Link>
                ) : (
                  <span className="font-mono text-sm uppercase">{discoverer.displayName}</span>
                )}
                <p className={`${styles.cardCopy} text-xs`}>
                  First registration {discoverer.firstRegisteredAt.toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.zeroState} role="status">
            Discoverer attribution will appear after the first registrations.
          </div>
        )}
      </section>

      <div className={`${styles.ctaRow} mt-6`}>
        <Link href={XENOBIOLOGY_COMPENDIUM_ROUTE}>
          <CommandButton variant="outline">Browse Categories</CommandButton>
        </Link>
        <Link href="/xenobiology">
          <CommandButton variant="outline">Xenobiome Forge</CommandButton>
        </Link>
      </div>
    </XenobiologyShell>
  );
}
