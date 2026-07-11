import type { AsclepianPatternSummary } from "@/lib/arcane-tools/asclepian-atlas/types";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";

export function AsclepianPatternSummaryView({ summary }: { summary: AsclepianPatternSummary }) {
  if (!summary.hasEnoughData && summary.totalEntries === 0) {
    return (
      <div className={styles.emptyState}>
        <p>The Atlas needs more entries before patterns can appear. A single record is still worth keeping.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!summary.hasEnoughData ? (
        <p className="text-sm text-muted-foreground">
          You have recorded {summary.totalEntries} entr{summary.totalEntries === 1 ? "y" : "ies"}. This may be worth
          noticing, but the Atlas needs more entries before broader patterns appear. This does not determine cause.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          These summaries describe what you recorded. They do not determine cause. You may want to discuss any concern
          with a qualified professional.
        </p>
      )}

      <div className={styles.grid}>
        <article className={styles.panel}>
          <p className={styles.actionLabel}>Recorded</p>
          <p className={styles.statValue}>{summary.totalEntries} entries</p>
          <p className="text-xs text-muted-foreground">{summary.totalMarkers} markers total</p>
        </article>
        <article className={styles.panel}>
          <p className={styles.actionLabel}>Marked for review</p>
          <p className={styles.statValue}>{summary.markedForReviewCount}</p>
        </article>
      </div>

      {summary.mostFrequentRegions.length ? (
        <section className={styles.panel}>
          <h3 className={styles.formLabel}>Areas you have recorded most often</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {summary.mostFrequentRegions.map((r) => (
              <li key={r.region}>
                {r.region} — appears in your entries {r.count} time{r.count === 1 ? "" : "s"}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {summary.mostFrequentMarkerTypes.length ? (
        <section className={styles.panel}>
          <h3 className={styles.formLabel}>Sensation types you have recorded</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {summary.mostFrequentMarkerTypes.map((t) => (
              <li key={t.type}>
                {t.label} — {t.count}× · avg intensity {t.avgIntensity.toFixed(1)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {summary.contextTagCounts.length ? (
        <section className={styles.panel}>
          <h3 className={styles.formLabel}>Context tags in your entries</h3>
          <ul className="mt-2 flex flex-wrap gap-2 text-xs">
            {summary.contextTagCounts.map((t) => (
              <li key={t.tag} className={styles.chip}>
                {t.tag} ({t.count})
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
