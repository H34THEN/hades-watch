import { PageShell } from "@/components/layout/PageShell";
import { CompanionDevicesPanel } from "@/components/xenobiology/CompanionDevicesPanel";
import { ReliquaryBoundaryNotice } from "@/components/xenobiology/ReliquaryBoundaryNotice";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listCompanionSessions } from "@/lib/xenobiology/companion/auth";

export const metadata = {
  title: "Field Uplink",
  robots: { index: false, follow: false },
};

export default async function CompanionDevicesPage() {
  const user = await requireApprovedAuth();
  const sessions = await listCompanionSessions(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell
        backHref="/xenobiology"
        backLabel="Workshop"
        currentPath="/xenobiology/companion"
      >
        <XenobiologyHeader
          eyebrow="Optional Field Terminal"
          title="FIELD UPLINK"
          subtitle="Connect Xenobiome Forge devices for private record sync — not the primary workshop."
          intro="Creation, identity sealing, naming, and publication remain website workshop operations. Companion v1 cannot publish, register discoveries, assign names, or moderate."
        />

        <section className={`${styles.panel} mb-6`} aria-labelledby="uplink-boundaries">
          <h2 id="uplink-boundaries" className={styles.sectionTitle}>
            Sync boundaries
          </h2>
          <ul className={styles.privacyList}>
            <li>Companion sync does not include the Stygian Reliquary.</li>
            <li>Connecting a device does not publish field records.</li>
            <li>Approve connections deliberately; revoke anytime below.</li>
          </ul>
        </section>

        <CompanionDevicesPanel
          devices={sessions.map((session) => ({
            id: session.id,
            deviceName: session.deviceName,
            clientId: session.clientId,
            platform: session.platform,
            scopes: session.scopes,
            createdAt: session.createdAt.toISOString(),
            lastUsedAt: session.lastUsedAt.toISOString(),
            revokedAt: session.revokedAt?.toISOString() ?? null,
          }))}
        />

        <div className="mt-6">
          <ReliquaryBoundaryNotice />
        </div>
      </XenobiologyShell>
    </PageShell>
  );
}
