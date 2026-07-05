import Link from "next/link";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CircePrivacyNotice } from "@/components/circe/CircePrivacyNotice";
import { CirceSettingsForm } from "@/components/circe/CirceSettingsForm";
import { CirceShell } from "@/components/circe/CirceShell";
import styles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Settings" };

export default async function CirceSettingsPage() {
  const user = await requireApprovedAuth();
  const settings = await getOrCreateCirceSettings(user.id);

  return (
    <CirceShell>
      <CircePageHeader title="Settings" subtitle="Private by default. You control export and deletion." />
      <CirceHudPanel title="preferences">
        <CirceSettingsForm settings={settings} />
      </CirceHudPanel>
      <div className={`${styles.grid} mt-4`}>
        <Link href="/arcane-tools/circe/settings/privacy" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <h2 className={styles.actionTitle}>Privacy</h2>
          </article>
        </Link>
        <Link href="/arcane-tools/circe/settings/export" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <h2 className={styles.actionTitle}>Export</h2>
          </article>
        </Link>
        <Link href="/arcane-tools/circe/settings/display" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <h2 className={styles.actionTitle}>Display</h2>
          </article>
        </Link>
        <Link href="/arcane-tools/circe/settings/specter" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <h2 className={styles.actionTitle}>Specter</h2>
          </article>
        </Link>
        <Link href="/arcane-tools/circe/device" className={styles.cardLink}>
          <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
            <h2 className={styles.actionTitle}>Device Sync</h2>
          </article>
        </Link>
      </div>
      <div className="mt-6">
        <CircePrivacyNotice showCrisis />
      </div>
    </CirceShell>
  );
}
