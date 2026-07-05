"use client";

import Link from "next/link";
import type { CirceAnalyticsSnapshot } from "@/lib/circe/analytics";
import { CirceMetricCard } from "@/components/circe/CirceMiniGraph";
import { CirceStrandTimeline } from "@/components/circe/CirceColorBead";
import { CirceMiniGraph } from "@/components/circe/CirceMiniGraph";
import styles from "@/components/circe/circe.module.css";

export function CirceAnalyticsDashboard({
  analytics,
  lowStim = false,
}: {
  analytics: CirceAnalyticsSnapshot;
  lowStim?: boolean;
}) {
  const helpfulTotal =
    analytics.helpfulnessCounts.yes +
    analytics.helpfulnessCounts.a_little +
    analytics.helpfulnessCounts.not_sure +
    analytics.helpfulnessCounts.not_today;

  return (
    <div>
      <p className="mb-6 text-sm text-muted-foreground">
        {analytics.greeting} This is only an observation.
      </p>

      <div className={styles.grid}>
        <CirceMetricCard label="Entries today" value={analytics.entriesToday} />
        <CirceMetricCard label="Entries this week" value={analytics.entriesWeek} />
        <CirceMetricCard label="Regulation today" value={analytics.regulationToday} />
        <CirceMetricCard label="Regulation week" value={analytics.regulationWeek} />
        {analytics.mostUsedSupportTool ? (
          <CirceMetricCard label="Most used support" value={analytics.mostUsedSupportTool} detail="This week" />
        ) : null}
        {analytics.lastSupportTool ? (
          <CirceMetricCard label="Latest support tool" value={analytics.lastSupportTool} />
        ) : null}
        <CirceMetricCard
          label="Linked support today"
          value={analytics.linkedSupportToday}
          detail="After check-in"
        />
        <CirceMetricCard
          label="Strong intensity"
          value={analytics.strongIntensityWeek}
          detail="Intensity ≥ 8 this week"
        />
        {analytics.topBodyAreaWeek ? (
          <CirceMetricCard label="Top body area" value={analytics.topBodyAreaWeek} detail="This week" />
        ) : null}
        {analytics.topEmotionL1Week ? (
          <CirceMetricCard label="Top emotion family" value={analytics.topEmotionL1Week} />
        ) : null}
        {analytics.topColorFamilyWeek ? (
          <CirceMetricCard label="Top color family" value={analytics.topColorFamilyWeek} />
        ) : null}
      </div>

      {helpfulTotal >= 2 ? (
        <section className={`${styles.panel} mt-6 rounded-sm p-4`}>
          <p className={styles.sectionLabel}>Helpfulness responses</p>
          <CirceMiniGraph
            items={[
              { label: "Yes", value: analytics.helpfulnessCounts.yes },
              { label: "A little", value: analytics.helpfulnessCounts.a_little },
              { label: "Not sure", value: analytics.helpfulnessCounts.not_sure },
              { label: "Not today", value: analytics.helpfulnessCounts.not_today },
            ].filter((i) => i.value > 0)}
          />
          <p className="mt-2 text-xs text-muted-foreground">This is only an observation.</p>
        </section>
      ) : null}

      {analytics.strandPreview.length > 0 ? (
        <section className={`${styles.panel} mt-6 rounded-sm p-4`}>
          <div className="mb-3 flex items-center justify-between">
            <p className={styles.sectionLabel}>Recent color strand</p>
            <Link href="/arcane-tools/circe/strands" className="text-xs text-primary hover:underline">
              View strands
            </Link>
          </div>
          <CirceStrandTimeline entries={analytics.strandPreview} lowStim={lowStim} />
        </section>
      ) : null}

      {analytics.bodyMapTop ? (
        <section className={`${styles.panel} mt-4 rounded-sm p-4`}>
          <p className={styles.sectionLabel}>Body map preview</p>
          <CirceMiniGraph items={[{ label: analytics.bodyMapTop.bodyArea, value: analytics.bodyMapTop.count }]} />
          <Link href="/arcane-tools/circe/body-map" className="mt-2 inline-block text-xs text-primary hover:underline">
            Open body map
          </Link>
        </section>
      ) : null}

      <section className={`${styles.panel} mt-4 rounded-sm p-4`}>
        <p className={styles.sectionLabel}>Support timeline</p>
        <p className="text-sm text-muted-foreground">
          {analytics.regulationWeek > 0
            ? `${analytics.regulationWeek} support session${analytics.regulationWeek === 1 ? "" : "s"} this week.`
            : "No support sessions this week. Quiet records are allowed."}
        </p>
        <Link href="/arcane-tools/circe/review?entryMode=REGULATION" className="mt-2 inline-block text-xs text-primary hover:underline">
          View regulation entries
        </Link>
      </section>

      <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
        {analytics.companionLines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}
