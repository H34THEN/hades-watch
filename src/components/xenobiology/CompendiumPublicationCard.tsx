import Link from "next/link";
import styles from "@/components/xenobiology/xenobiology.module.css";
import type { PublicCompendiumCardView } from "@/lib/xenobiology/compendium/public-view";
import { entityTypeLabel } from "@/lib/xenobiology/enums";

export function CompendiumPublicationCard({ item }: { item: PublicCompendiumCardView }) {
  return (
    <article className={styles.discoveryCard}>
      <Link href={item.href} className={styles.discoveryCardLink}>
        <p className={styles.sectionLabel}>
          {entityTypeLabel(item.entityType)} · {item.namingLabel}
        </p>
        <h3 className={styles.cardTitle}>{item.headline}</h3>
        <p className={`${styles.cardCopy} text-xs`}>
          {item.namingState === "named" ? `Observation: ${item.observationTitle}` : item.observationTitle}
        </p>
        {item.summary ? (
          <p className={`${styles.cardCopy} line-clamp-3`}>{item.summary}</p>
        ) : (
          <p className={`${styles.cardCopy} text-xs`}>No public summary provided.</p>
        )}
        <p className={`${styles.cardCopy} mt-2 text-xs`}>
          {item.discoverer ? (
            <>
              Discovered by {item.discoverer.displayName}
              {" · "}
            </>
          ) : null}
          Published {item.publishedAtLabel}
        </p>
        <p className={`${styles.cardCopy} font-mono text-xs opacity-80`}>{item.displayFingerprint}</p>
      </Link>
      {item.discoverer?.profileHref ? (
        <p className={`${styles.cardCopy} mt-2 text-xs`}>
          <Link href={item.discoverer.profileHref} className="underline">
            Discoverer profile
          </Link>
        </p>
      ) : null}
    </article>
  );
}
