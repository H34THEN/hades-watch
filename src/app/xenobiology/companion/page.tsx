import { PageShell } from "@/components/layout/PageShell";
import { CompanionDevicesPanel } from "@/components/xenobiology/CompanionDevicesPanel";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listCompanionSessions } from "@/lib/xenobiology/companion/auth";

export const metadata = {
  title: "Companion Field Terminals",
  robots: { index: false, follow: false },
};

export default async function CompanionDevicesPage() {
  const user = await requireApprovedAuth();
  const sessions = await listCompanionSessions(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref="/xenobiology" backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow="Companion Bridge"
          title="Connected Field Terminals"
          subtitle="Review and revoke Xenobiome Forge companion sessions."
        />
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
      </XenobiologyShell>
    </PageShell>
  );
}
