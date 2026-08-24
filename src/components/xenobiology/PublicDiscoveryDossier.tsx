import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  XenobiologyCanonicalName,
  XenobiologyObservationTitle,
} from "@/components/xenobiology/XenobiologyCanonicalName";
import { CompendiumPublicationCard } from "@/components/xenobiology/CompendiumPublicationCard";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  SCIENCE_LEDGER_LEGEND,
  toPublicCompendiumCardView,
  toPublicDiscovererView,
  type PublicProvenanceView,
  type PublicScientificField,
} from "@/lib/xenobiology/compendium/public-view";
import type { PublicCompendiumCard } from "@/lib/xenobiology/compendium/queries";
import type { PublicCanonicalName, PublicNameHistoryEntry } from "@/lib/xenobiology/naming/types";
import { entityTypeLabel } from "@/lib/xenobiology/enums";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

export function PublicScientificProfile({
  entityType,
  fields,
  summary,
  fieldNote,
}: {
  entityType: XenobiologyEntityType;
  fields: PublicScientificField[];
  summary: string | null;
  fieldNote: string | null;
}) {
  return (
    <section className={`${styles.panel} space-y-4`} aria-labelledby="scientific-profile-heading">
      <div>
        <p className={styles.sectionLabel}>Scientific profile</p>
        <h2 id="scientific-profile-heading" className={styles.sectionTitle}>
          {entityTypeLabel(entityType)}
        </h2>
      </div>
      {summary ? (
        <div>
          <p className={styles.sectionLabel}>Public summary</p>
          <p className="mt-1 whitespace-pre-wrap text-sm">{summary}</p>
        </div>
      ) : null}
      {fieldNote ? (
        <div>
          <p className={styles.sectionLabel}>Selected public field note</p>
          <p className="mt-1 whitespace-pre-wrap text-sm">{fieldNote}</p>
        </div>
      ) : null}
      {fields.length ? (
        <dl className={styles.provenanceGrid}>
          {fields.map((field) => (
            <div key={field.label}>
              <dt className={styles.sectionLabel}>{field.label}</dt>
              <dd className="mt-1 text-sm capitalize">{field.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.cardCopy}>No additional sealed identity traits were published for this profile.</p>
      )}
    </section>
  );
}

export function PublicScienceLedgerLegend() {
  return (
    <section className={`${styles.panel} space-y-3`} aria-labelledby="science-ledger-heading">
      <div>
        <p className={styles.sectionLabel}>Archive vocabulary</p>
        <h2 id="science-ledger-heading" className={styles.sectionTitle}>
          Science ledger
        </h2>
        <p className={styles.cardCopy}>
          Specimen-level synthesis ledger entries remain part of private workshop provenance under the current
          publication contract. The Compendium uses these classifications as shared scientific vocabulary.
        </p>
      </div>
      <ul className="space-y-2">
        {SCIENCE_LEDGER_LEGEND.map((entry) => (
          <li key={entry.id} className="text-sm">
            <span className={styles.sectionLabel}>{entry.label}</span>
            <p className="mt-1 text-muted-foreground">{entry.meaning}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PublicProvenancePanel({ provenance }: { provenance: PublicProvenanceView }) {
  return (
    <section className={`${styles.panel} space-y-4`} aria-labelledby="public-provenance-heading">
      <div>
        <p className={styles.sectionLabel}>Provenance</p>
        <h2 id="public-provenance-heading" className={styles.sectionTitle}>
          Why this record is trustworthy
        </h2>
        <p className={styles.cardCopy}>
          Sealed identity is deterministic. EID0LON may assist private workshop interpretation but does not own
          public discoveries.
        </p>
      </div>
      <dl className={styles.provenanceGrid}>
        <div>
          <dt className={styles.sectionLabel}>Synthesis</dt>
          <dd className="mt-1 text-sm">{provenance.synthesis}</dd>
        </div>
        <div>
          <dt className={styles.sectionLabel}>Identity</dt>
          <dd className="mt-1 text-sm">{provenance.identity}</dd>
        </div>
        <div>
          <dt className={styles.sectionLabel}>Assistance</dt>
          <dd className="mt-1 text-sm">{provenance.assistance}</dd>
          <p className="mt-1 text-xs text-muted-foreground">{provenance.assistanceNote}</p>
        </div>
        <div>
          <dt className={styles.sectionLabel}>Publication</dt>
          <dd className="mt-1 text-sm">{provenance.publication}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className={styles.sectionLabel}>Discovery</dt>
          <dd className="mt-1 text-sm">{provenance.discovery}</dd>
        </div>
      </dl>
      <details className={styles.advancedDetails}>
        <summary className={styles.sectionLabel}>Advanced technical details</summary>
        <dl className={`${styles.provenanceGrid} mt-3`}>
          {provenance.advanced.map((row) => (
            <div key={row.label}>
              <dt className={styles.sectionLabel}>{row.label}</dt>
              <dd className="mt-1 break-all font-mono text-xs">{row.value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}

export function PublicNamingRecordPanel({
  canonical,
  observationTitle,
  nameHistory,
}: {
  canonical: PublicCanonicalName;
  observationTitle: string;
  nameHistory: PublicNameHistoryEntry[];
}) {
  return (
    <section className={`${styles.panel} space-y-4`} aria-labelledby="naming-record-heading">
      <div>
        <p className={styles.sectionLabel}>Naming record</p>
        <h2 id="naming-record-heading" className={styles.sectionTitle}>
          Canonical designation
        </h2>
      </div>
      <XenobiologyCanonicalName canonical={canonical} />
      <XenobiologyObservationTitle title={observationTitle} />
      {nameHistory.length ? (
        <div>
          <h3 className={styles.sectionLabel}>Name history</h3>
          <ul className="mt-2 space-y-2">
            {nameHistory.map((entry) => (
              <li key={entry.id} className="border border-border/40 p-3 text-sm">
                <p className="font-medium">{entry.commonName}</p>
                {entry.scientificName ? <p className="italic text-muted-foreground">{entry.scientificName}</p> : null}
                <p className="mt-1 text-xs text-muted-foreground">
                  Effective {entry.effectiveAt.toLocaleDateString()}
                  {entry.supersededAt
                    ? ` · Superseded ${entry.supersededAt.toLocaleDateString()}`
                    : " · Current"}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className={styles.cardCopy}>No canonical name history yet.</p>
      )}
    </section>
  );
}

export function DiscoveryOwnerActions({
  privateRecordId,
  canManageNaming,
  registryEntryId,
}: {
  privateRecordId: string | null;
  canManageNaming: boolean;
  registryEntryId: string;
}) {
  if (!privateRecordId && !canManageNaming) return null;
  return (
    <section
      className={`${styles.panel} ${styles.hubUtilityPanel} space-y-3`}
      aria-labelledby="owner-actions"
      data-testid="xeno-owner-actions"
    >
      <h2 id="owner-actions" className={styles.sectionTitle}>
        Your research
      </h2>
      <p className={styles.cardCopy}>Visible only to you as an authorized owner of this discovery.</p>
      <div className={styles.ctaRow}>
        {privateRecordId ? (
          <Link href={`/xenobiology/record/${privateRecordId}`}>
            <CommandButton>Open private record</CommandButton>
          </Link>
        ) : null}
        {privateRecordId ? (
          <Link href={`/xenobiology/record/${privateRecordId}/publish`}>
            <CommandButton>Manage publication</CommandButton>
          </Link>
        ) : null}
        {canManageNaming ? (
          <Link href={`/xenobiology/discovery/${registryEntryId}/name`}>
            <CommandButton>Naming status</CommandButton>
          </Link>
        ) : null}
        <Link href="/xenobiology">
          <CommandButton>Continue research</CommandButton>
        </Link>
      </div>
    </section>
  );
}

export function RelatedDiscoveriesPanel({
  sameCategory,
  sameDiscoverer,
}: {
  sameCategory: PublicCompendiumCard[];
  sameDiscoverer: PublicCompendiumCard[];
}) {
  if (!sameCategory.length && !sameDiscoverer.length) return null;
  return (
    <section className="space-y-6" aria-labelledby="related-discoveries">
      <h2 id="related-discoveries" className={styles.sectionTitle}>
        Related archive
      </h2>
      {sameCategory.length ? (
        <div className="space-y-3">
          <h3 className={styles.sectionLabel}>More in this classification</h3>
          <div className={styles.grid}>
            {sameCategory.map((item) => (
              <CompendiumPublicationCard key={item.publicationId} item={toPublicCompendiumCardView(item)} />
            ))}
          </div>
        </div>
      ) : null}
      {sameDiscoverer.length ? (
        <div className="space-y-3">
          <h3 className={styles.sectionLabel}>More by this discoverer</h3>
          <div className={styles.grid}>
            {sameDiscoverer.map((item) => (
              <CompendiumPublicationCard key={item.publicationId} item={toPublicCompendiumCardView(item)} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function PublicIdentityHeaderMeta({
  entityType,
  displayFingerprint,
  discoverer,
  registeredAt,
  discoverySource,
}: {
  entityType: XenobiologyEntityType;
  displayFingerprint: string;
  discoverer: ReturnType<typeof toPublicDiscovererView>;
  registeredAt: Date;
  discoverySource: string;
}) {
  return (
    <dl className={`${styles.stateRail} mb-6`} aria-label="Discovery identity">
      <div className={`${styles.stateChip} ${styles.stateChip_public}`}>
        <dt className={styles.stateChipLabel}>Classification</dt>
        <dd className={styles.stateChipValue}>{entityTypeLabel(entityType)}</dd>
      </div>
      <div className={`${styles.stateChip} ${styles.stateChip_sealed}`}>
        <dt className={styles.stateChipLabel}>Identity</dt>
        <dd className={styles.stateChipValue}>Sealed · {displayFingerprint}</dd>
      </div>
      <div className={`${styles.stateChip} ${styles.stateChip_default}`}>
        <dt className={styles.stateChipLabel}>Discoverer</dt>
        <dd className={styles.stateChipValue}>
          {discoverer?.profileHref ? (
            <Link href={discoverer.profileHref} className="underline">
              {discoverer.displayName}
            </Link>
          ) : (
            (discoverer?.displayName ?? "Unknown")
          )}
        </dd>
      </div>
      <div className={`${styles.stateChip} ${styles.stateChip_default}`}>
        <dt className={styles.stateChipLabel}>Registered</dt>
        <dd className={styles.stateChipValue}>{registeredAt.toLocaleDateString()}</dd>
      </div>
      <div className={`${styles.stateChip} ${styles.stateChip_default}`}>
        <dt className={styles.stateChipLabel}>Source</dt>
        <dd className={styles.stateChipValue}>{discoverySource.replace(/_/g, " ")}</dd>
      </div>
    </dl>
  );
}
