import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  XenobiologyCanonicalName,
  XenobiologyObservationTitle,
} from "@/components/xenobiology/XenobiologyCanonicalName";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  XENOBIOLOGY_ATTRIBUTION_LINE,
  XENOBIOLOGY_COMPENDIUM_ROUTE,
  XENOBIOLOGY_IDENTITY_LINE,
} from "@/lib/xenobiology/constants";
import { getPublicRegistryDetail } from "@/lib/xenobiology/compendium/queries";
import { entityTypeLabel } from "@/lib/xenobiology/enums";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ fullFingerprint: string }>;
}) {
  const { fullFingerprint } = await params;
  const detail = await getPublicRegistryDetail(fullFingerprint);
  if (!detail || detail.observations.length === 0) {
    return { title: "Specimen | Xenobiology Compendium", robots: { index: false } };
  }
  const title =
    detail.canonical.publicState === "named" && detail.canonical.commonName
      ? detail.canonical.commonName
      : detail.observations[0]!.publicTitle;
  return {
    title: `${title} | Xenobiology Compendium`,
    description:
      detail.observations[0]!.publicSummary ?? `${entityTypeLabel(detail.entityType)} registry signal.`,
  };
}

export default async function CompendiumSpecimenPage({
  params,
}: {
  params: Promise<{ fullFingerprint: string }>;
}) {
  const { fullFingerprint } = await params;
  const detail = await getPublicRegistryDetail(fullFingerprint);
  if (!detail || detail.observations.length === 0) notFound();

  const primary = detail.observations[0]!;
  const pageTitle =
    detail.canonical.publicState === "named" && detail.canonical.commonName
      ? detail.canonical.commonName.toUpperCase()
      : "UNNAMED SIGNAL";

  return (
    <PageShell variant="wide">
      <XenobiologyShell backHref={XENOBIOLOGY_COMPENDIUM_ROUTE} backLabel="Compendium">
        <XenobiologyHeader
          eyebrow="REGISTRY SIGNAL"
          title={pageTitle}
          subtitle={entityTypeLabel(detail.entityType)}
        />

        <p className={styles.attribution}>{XENOBIOLOGY_IDENTITY_LINE}</p>
        <p className={styles.attribution}>{XENOBIOLOGY_ATTRIBUTION_LINE}</p>
        <p className={styles.attribution}>Names can change. Identity persists.</p>

        <section className={`${styles.panel} my-6 space-y-4`}>
          <XenobiologyCanonicalName canonical={detail.canonical} />
          <XenobiologyObservationTitle title={primary.publicTitle} />

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className={styles.sectionLabel}>Display Fingerprint</dt>
              <dd className="mt-1 font-mono text-xs">{detail.displayFingerprint}</dd>
            </div>
            <div>
              <dt className={styles.sectionLabel}>Discovery Source</dt>
              <dd className="mt-1 capitalize">{detail.discoverySource.replace("_", " ")}</dd>
            </div>
            <div>
              <dt className={styles.sectionLabel}>First Discoverer</dt>
              <dd className="mt-1">
                {detail.firstDiscoverer?.profileHref ? (
                  <Link href={detail.firstDiscoverer.profileHref} className="underline">
                    {detail.firstDiscoverer.displayName}
                  </Link>
                ) : (
                  detail.firstDiscoverer?.displayName ?? "Unknown discoverer"
                )}
              </dd>
            </div>
            <div>
              <dt className={styles.sectionLabel}>Registered</dt>
              <dd className="mt-1">{detail.registeredAt.toLocaleString()}</dd>
            </div>
          </dl>

          <details className="rounded border border-border p-3">
            <summary className="cursor-pointer font-mono text-xs uppercase">Full SHA-256 fingerprint</summary>
            <p className="mt-2 break-all font-mono text-xs">{detail.fullFingerprint}</p>
          </details>

          {primary.publicSummary ? (
            <div>
              <h2 className={styles.sectionTitle}>Public Summary</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm">{primary.publicSummary}</p>
            </div>
          ) : null}

          {primary.publicFieldNote ? (
            <div>
              <h2 className={styles.sectionTitle}>Selected Public Field Note</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm">{primary.publicFieldNote}</p>
            </div>
          ) : null}

          <div>
            <h2 className={styles.sectionTitle}>Public Identity Traits</h2>
            <pre className="mt-2 overflow-x-auto rounded border border-border bg-background p-3 text-xs">
              {JSON.stringify(detail.identityPayload, null, 2)}
            </pre>
          </div>
        </section>

        {detail.nameHistory.length ? (
          <section className="my-6 space-y-3">
            <h2 className={styles.sectionTitle}>Name History</h2>
            <ul className="space-y-2">
              {detail.nameHistory.map((entry) => (
                <li key={entry.id} className={styles.panel}>
                  <p className="font-mono text-sm">{entry.commonName}</p>
                  {entry.scientificName ? (
                    <p className={`${styles.cardCopy} italic`}>{entry.scientificName}</p>
                  ) : null}
                  <p className={`${styles.cardCopy} text-xs`}>
                    Effective {entry.effectiveAt.toLocaleDateString()}
                    {entry.supersededAt
                      ? ` · Previously cataloged until ${entry.supersededAt.toLocaleDateString()}`
                      : " · Current"}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {detail.observations.length > 1 ? (
          <section className="my-6 space-y-3">
            <h2 className={styles.sectionTitle}>Additional Public Observations</h2>
            <ul className="space-y-3">
              {detail.observations.slice(1).map((observation) => (
                <li key={observation.publicationId} className={styles.panel}>
                  <p className={styles.cardTitle}>{observation.publicTitle}</p>
                  {observation.publicSummary ? (
                    <p className={styles.cardCopy}>{observation.publicSummary}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className={styles.ctaRow}>
          <Link href={XENOBIOLOGY_COMPENDIUM_ROUTE}>
            <CommandButton variant="outline">Back to Compendium</CommandButton>
          </Link>
        </div>
      </XenobiologyShell>
    </PageShell>
  );
}
