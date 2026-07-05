import Link from "next/link";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CircePrivacyNotice } from "@/components/circe/CircePrivacyNotice";
import { CirceShell } from "@/components/circe/CirceShell";
import styles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceHomeSummary } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE" };

export default async function CirceHomePage() {
  const user = await requireApprovedAuth();
  const summary = await getCirceHomeSummary(user.id);

  const countLine =
    summary.todayCount === 0
      ? "No entry yet today. Quiet records are allowed."
      : `${summary.todayCount} entr${summary.todayCount === 1 ? "y" : "ies"} today. Your body has been heard.`;

  return (
    <CirceShell>
      <CircePageHeader title="CIRCE" subtitle="Private emotional telemetry. Start with the body." />

      <CirceHudPanel accent title="daily.companion">
        <p className="text-sm">{summary.companionLine}</p>
        <p className="mt-2 text-sm text-muted-foreground">{countLine}</p>
        {summary.lastReflection ? (
          <p className="mt-3 text-xs text-muted-foreground">Last reflection: {summary.lastReflection}</p>
        ) : null}
      </CirceHudPanel>

      <div className={`${styles.grid} mt-4`}>
        <Link href="/arcane-tools/circe/check-in" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.panelMagenta} ${styles.actionCard} rounded-sm`}>
            <p className={styles.actionLabel}>Primary</p>
            <h2 className={styles.actionTitle}>Start Body Check-In</h2>
          </article>
        </Link>
        <Link href="/arcane-tools/circe/regulate" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <p className={styles.actionLabel}>Regulate</p>
            <h2 className={styles.actionTitle}>Regulation Library</h2>
          </article>
        </Link>
        <Link href="/arcane-tools/circe/review" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <p className={styles.actionLabel}>Memory</p>
            <h2 className={styles.actionTitle}>Review</h2>
          </article>
        </Link>
        <Link href="/arcane-tools/circe/patterns" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <p className={styles.actionLabel}>Observe</p>
            <h2 className={styles.actionTitle}>Patterns</h2>
          </article>
        </Link>
        <Link href="/arcane-tools/circe/body-map" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <p className={styles.actionLabel}>Body</p>
            <h2 className={styles.actionTitle}>Body Map</h2>
            {summary.topBodyAreaWeek ? (
              <p className="mt-2 text-xs text-muted-foreground">
                This week: {summary.topBodyAreaWeek} noted often
              </p>
            ) : null}
          </article>
        </Link>
        <Link href="/arcane-tools/circe/settings" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <p className={styles.actionLabel}>Privacy</p>
            <h2 className={styles.actionTitle}>Settings</h2>
          </article>
        </Link>
      </div>

      <div className="mt-6">
        <CircePrivacyNotice />
      </div>
    </CirceShell>
  );
}
