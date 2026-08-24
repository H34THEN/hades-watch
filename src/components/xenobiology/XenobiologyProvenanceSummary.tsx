import styles from "@/components/xenobiology/xenobiology.module.css";

type ProvenanceRow = { label: string; value: string; note?: string };

export function XenobiologyProvenanceSummary({
  rows,
  advanced,
}: {
  rows: ProvenanceRow[];
  advanced?: ProvenanceRow[];
}) {
  return (
    <section className={`${styles.panel} space-y-4`} aria-labelledby="provenance-summary-heading">
      <div>
        <p className={styles.sectionLabel}>Provenance</p>
        <h2 id="provenance-summary-heading" className={styles.sectionTitle}>
          How this record was made
        </h2>
        <p className={styles.cardCopy}>
          The deterministic synthesis engine is authoritative. EID0LON may assist interpretation; it does not
          invent sealed identity.
        </p>
      </div>
      <dl className={styles.provenanceGrid}>
        {rows.map((row) => (
          <div key={row.label}>
            <dt className={styles.sectionLabel}>{row.label}</dt>
            <dd className="mt-1 text-sm">{row.value}</dd>
            {row.note ? <p className="mt-1 text-xs text-muted-foreground">{row.note}</p> : null}
          </div>
        ))}
      </dl>
      {advanced?.length ? (
        <details className={styles.advancedDetails}>
          <summary className={styles.sectionLabel}>Advanced technical details</summary>
          <dl className={`${styles.provenanceGrid} mt-3`}>
            {advanced.map((row) => (
              <div key={row.label}>
                <dt className={styles.sectionLabel}>{row.label}</dt>
                <dd className="mt-1 break-all font-mono text-xs">{row.value}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
    </section>
  );
}
