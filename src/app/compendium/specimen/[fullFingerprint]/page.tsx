import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  DiscoveryOwnerActions,
  PublicIdentityHeaderMeta,
  PublicNamingRecordPanel,
  PublicProvenancePanel,
  PublicScienceLedgerLegend,
  PublicScientificProfile,
  RelatedDiscoveriesPanel,
} from "@/components/xenobiology/PublicDiscoveryDossier";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { getSessionUser } from "@/lib/auth/session";
import {
  XENOBIOLOGY_ATTRIBUTION_LINE,
  XENOBIOLOGY_COMPENDIUM_ROUTE,
  XENOBIOLOGY_IDENTITY_LINE,
} from "@/lib/xenobiology/constants";
import {
  getOwnerPrivateRecordForRegistry,
  getPublicRegistryDetail,
  getRelatedPublicByCategory,
  getRelatedPublicByDiscoverer,
} from "@/lib/xenobiology/compendium/queries";
import {
  buildPublicProvenanceView,
  buildPublicScientificProfile,
  toPublicDiscovererView,
} from "@/lib/xenobiology/compendium/public-view";
import { entityTypeLabel } from "@/lib/xenobiology/enums";
import { isNamingEligible } from "@/lib/xenobiology/naming/eligibility";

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
  const description =
    detail.observations[0]!.publicSummary ??
    `Public ${entityTypeLabel(detail.entityType)} discovery in the Hades Watch Xenobiology Compendium.`;
  return {
    title: `${title} — Xenobiology Compendium | Hades Watch`,
    description,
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
  const discoverer = toPublicDiscovererView(detail.firstDiscoverer);
  const scientificFields = buildPublicScientificProfile(detail.entityType, detail.identityPayload);
  const provenance = buildPublicProvenanceView({
    generationRecipeHash: detail.generationRecipeHash,
    identitySchemaVersion: detail.identitySchemaVersion,
    fullFingerprint: detail.fullFingerprint,
    displayFingerprint: detail.displayFingerprint,
    discoverySource: detail.discoverySource,
    registeredAt: detail.registeredAt,
    publishedAt: primary.publishedAt,
    discoverer,
  });

  const viewer = await getSessionUser();
  let privateRecordId: string | null = null;
  let canManageNaming = false;
  if (viewer) {
    const owned = await getOwnerPrivateRecordForRegistry({
      userId: viewer.id,
      registryEntryId: detail.registryEntryId,
    });
    privateRecordId = owned?.recordId ?? null;
    canManageNaming = await isNamingEligible(viewer.id, detail.registryEntryId);
  }

  const [sameCategory, sameDiscoverer] = await Promise.all([
    getRelatedPublicByCategory({
      entityType: detail.entityType,
      excludeRegistryEntryId: detail.registryEntryId,
      limit: 4,
    }),
    detail.discovererUserId
      ? getRelatedPublicByDiscoverer({
          discovererId: detail.discovererUserId,
          excludeRegistryEntryId: detail.registryEntryId,
          limit: 4,
        })
      : Promise.resolve([]),
  ]);

  const pageTitle =
    detail.canonical.publicState === "named" && detail.canonical.commonName
      ? detail.canonical.commonName.toUpperCase()
      : "UNNAMED SIGNAL";

  return (
    <PageShell variant="wide">
      <XenobiologyShell
        backHref={XENOBIOLOGY_COMPENDIUM_ROUTE}
        backLabel="Compendium"
        currentPath={`/compendium/specimen/${fullFingerprint}`}
        showWorkshopNav
      >
        <XenobiologyHeader
          eyebrow="PUBLIC DISCOVERY DOSSIER"
          title={pageTitle}
          subtitle={`${entityTypeLabel(detail.entityType)} · sealed identity · public observation`}
          intro="This dossier shows only deliberately published scientific fields. Private workshop notes remain in the owner's field record."
        />

        <p className={styles.attribution}>{XENOBIOLOGY_IDENTITY_LINE}</p>
        <p className={styles.attribution}>{XENOBIOLOGY_ATTRIBUTION_LINE}</p>

        <PublicIdentityHeaderMeta
          entityType={detail.entityType}
          displayFingerprint={detail.displayFingerprint}
          discoverer={discoverer}
          registeredAt={detail.registeredAt}
          discoverySource={detail.discoverySource}
        />

        <DiscoveryOwnerActions
          privateRecordId={privateRecordId}
          canManageNaming={canManageNaming}
          registryEntryId={detail.registryEntryId}
        />

        <div className="my-6 space-y-6">
          <PublicNamingRecordPanel
            canonical={detail.canonical}
            observationTitle={primary.publicTitle}
            nameHistory={detail.nameHistory}
          />

          <PublicScientificProfile
            entityType={detail.entityType}
            fields={scientificFields}
            summary={primary.publicSummary}
            fieldNote={primary.publicFieldNote}
          />

          <PublicScienceLedgerLegend />

          <PublicProvenancePanel provenance={provenance} />

          {detail.observations.length > 1 ? (
            <section className={`${styles.panel} space-y-3`} aria-labelledby="more-observations">
              <h2 id="more-observations" className={styles.sectionTitle}>
                Additional public observations
              </h2>
              <ul className="space-y-3">
                {detail.observations.slice(1).map((observation) => (
                  <li key={observation.publicationId}>
                    <p className={styles.cardTitle}>{observation.publicTitle}</p>
                    {observation.publicSummary ? (
                      <p className={styles.cardCopy}>{observation.publicSummary}</p>
                    ) : null}
                    <p className={`${styles.cardCopy} text-xs`}>
                      Published {observation.publishedAt.toLocaleDateString()}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <RelatedDiscoveriesPanel sameCategory={sameCategory} sameDiscoverer={sameDiscoverer} />
        </div>

        <div className={styles.ctaRow}>
          <Link href={XENOBIOLOGY_COMPENDIUM_ROUTE}>
            <CommandButton>Back to Compendium</CommandButton>
          </Link>
          <Link href="/xenobiology">
            <CommandButton>Workshop</CommandButton>
          </Link>
        </div>
      </XenobiologyShell>
    </PageShell>
  );
}
