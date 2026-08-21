import Link from "next/link";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { entityTypeLabel } from "@/lib/xenobiology/enums";
import type { PublicCompendiumCard } from "@/lib/xenobiology/compendium/queries";

export function CompendiumPublicationCard({ item }: { item: PublicCompendiumCard }) {
  const headline =
    item.canonical.publicState === "named" && item.canonical.commonName
      ? item.canonical.commonName
      : "Unnamed Signal";

  return (
    <article className={styles.panel}>
      <p className={styles.sectionLabel}>{entityTypeLabel(item.entityType)}</p>
      <h3 className={styles.cardTitle}>
        <Link href={`/compendium/specimen/${item.fullFingerprint}`} className="hover:underline">
          {headline}
        </Link>
      </h3>
      {item.canonical.publicState === "named" ? (
        <p className={`${styles.cardCopy} text-xs`}>Observation: {item.publicTitle}</p>
      ) : (
        <p className={`${styles.cardCopy} text-xs`}>{item.publicTitle}</p>
      )}
      <p className={`${styles.cardCopy} font-mono text-xs`}>{item.displayFingerprint}</p>
      {item.publicSummary ? <p className={styles.cardCopy}>{item.publicSummary}</p> : null}
      <p className={`${styles.cardCopy} mt-2`}>
        {item.firstDiscoverer ? (
          <>
            First discoverer:{" "}
            {item.firstDiscoverer.profileHref ? (
              <Link href={item.firstDiscoverer.profileHref} className="underline">
                {item.firstDiscoverer.displayName}
              </Link>
            ) : (
              item.firstDiscoverer.displayName
            )}
          </>
        ) : (
          "Discoverer attribution pending"
        )}
      </p>
      <p className={`${styles.cardCopy} text-xs`}>
        Published {item.publishedAt.toLocaleDateString()} · {item.discoverySource.replace("_", " ")}
      </p>
    </article>
  );
}
