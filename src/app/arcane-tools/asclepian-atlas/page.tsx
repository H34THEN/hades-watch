import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import {
  AsclepianAtlasBadgeRow,
  AsclepianAtlasPageHeader,
  AsclepianAtlasShell,
} from "@/components/arcane-tools/asclepian-atlas/AsclepianAtlasShell";
import { AsclepianHistoryList } from "@/components/arcane-tools/asclepian-atlas/AsclepianHistoryList";
import { AsclepianSafetyNotice } from "@/components/arcane-tools/asclepian-atlas/AsclepianSafetyNotice";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  getAsclepianAtlasDashboardStats,
  getOrCreateAsclepianAtlasSettings,
  listAsclepianAtlasEntries,
} from "@/lib/arcane-tools/asclepian-atlas/queries";

export const metadata = {
  title: "ASCLEPIAN ATLAS",
  description: "Private full-body check-ins and sensation mapping — not diagnosis.",
};

export default async function AsclepianAtlasHomePage() {
  const user = await requireApprovedAuth();
  const [settings, stats, recent] = await Promise.all([
    getOrCreateAsclepianAtlasSettings(user.id),
    getAsclepianAtlasDashboardStats(user.id),
    listAsclepianAtlasEntries(user.id, { limit: 5 }),
  ]);

  return (
    <PageShell variant="dashboard" scanlines>
      <AsclepianAtlasShell lowStim={settings.lowStimulation} highContrast={settings.highContrast}>
        <AsclepianAtlasPageHeader
          title="ASCLEPIAN ATLAS"
          subtitle="Full-body check-ins, sensation mapping, and private physical signal tracking."
        />
        <AsclepianAtlasBadgeRow />
        <AsclepianSafetyNotice compact />

        <div className={`${styles.grid} my-6`}>
          <article className={styles.panel}>
            <p className={styles.actionLabel}>This week</p>
            <p className={styles.statValue}>{stats.weekEntryCount}</p>
            <p className="text-xs text-muted-foreground">{stats.weekMarkerCount} markers</p>
          </article>
          <article className={styles.panel}>
            <p className={styles.actionLabel}>For review</p>
            <p className={styles.statValue}>{stats.markedForReviewCount}</p>
          </article>
          <article className={styles.panel}>
            <p className={styles.actionLabel}>Latest entry</p>
            <p className="text-sm">
              {stats.latestEntryDate ? stats.latestEntryDate.toLocaleDateString() : "None yet"}
            </p>
          </article>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          <Link href="/arcane-tools/asclepian-atlas/new">
            <CommandButton>New Full Body Check-In</CommandButton>
          </Link>
          <Link href="/arcane-tools/asclepian-atlas/new?mode=quick_body_mark">
            <CommandButton variant="outline">Quick Body Mark</CommandButton>
          </Link>
          <Link href="/arcane-tools/asclepian-atlas/history">
            <CommandButton variant="outline">History</CommandButton>
          </Link>
          <Link href="/arcane-tools/asclepian-atlas/patterns">
            <CommandButton variant="outline">Patterns</CommandButton>
          </Link>
        </div>

        <section>
          <h2 className={styles.formLabel}>Recent entries</h2>
          <AsclepianHistoryList entries={recent} />
        </section>
      </AsclepianAtlasShell>
    </PageShell>
  );
}
