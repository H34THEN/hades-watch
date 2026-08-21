import Link from "next/link";
import styles from "@/components/xenobiology/xenobiology.module.css";
import type { PublicCanonicalName } from "@/lib/xenobiology/naming/types";

export function XenobiologyCanonicalName({
  canonical,
  className,
}: {
  canonical: PublicCanonicalName;
  className?: string;
}) {
  if (canonical.publicState === "named" && canonical.commonName) {
    return (
      <div className={className}>
        <p className={styles.sectionLabel}>Canonical Name</p>
        <p className={`${styles.cardTitle} normal-case tracking-normal`}>{canonical.commonName}</p>
        {canonical.scientificName ? (
          <p className={`${styles.cardCopy} italic`}>{canonical.scientificName}</p>
        ) : null}
        {canonical.pronunciation ? (
          <p className={`${styles.cardCopy} text-xs`}>Pronunciation: {canonical.pronunciation}</p>
        ) : null}
      </div>
    );
  }

  if (canonical.publicState === "pending_review") {
    return (
      <div className={className}>
        <p className={styles.sectionLabel}>Naming Status</p>
        <p className={styles.cardCopy}>Naming proposal under review</p>
      </div>
    );
  }

  return (
    <div className={className}>
      <p className={styles.sectionLabel}>Canonical Name</p>
      <p className={styles.cardCopy}>Unnamed Signal</p>
    </div>
  );
}

export function XenobiologyObservationTitle({ title }: { title: string }) {
  return (
    <div>
      <p className={styles.sectionLabel}>Observation Title</p>
      <p className="text-sm">{title}</p>
      <p className={`${styles.cardCopy} text-xs`}>
        Publication title is descriptive presentation text, not a canonical Compendium name.
      </p>
    </div>
  );
}

export function XenobiologyDiscovererAttribution({
  displayName,
  profileHref,
  label = "First Discoverer",
}: {
  displayName: string;
  profileHref: string | null;
  label?: string;
}) {
  return (
    <p className="text-sm">
      <span className={styles.sectionLabel}>{label}</span>
      <span className="ml-2">
        {profileHref ? (
          <Link href={profileHref} className="underline">
            {displayName}
          </Link>
        ) : (
          displayName
        )}
      </span>
    </p>
  );
}
