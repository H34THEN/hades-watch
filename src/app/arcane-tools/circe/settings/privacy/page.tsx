import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CircePrivacyNotice } from "@/components/circe/CircePrivacyNotice";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "CIRCE Privacy" };

export default async function CircePrivacySettingsPage() {
  await requireApprovedAuth();
  return (
    <CirceShell backHref="/arcane-tools/circe/settings">
      <CircePageHeader title="Privacy" subtitle="CIRCE entries are private by default." />
      <CircePrivacyNotice showCrisis />
    </CirceShell>
  );
}
