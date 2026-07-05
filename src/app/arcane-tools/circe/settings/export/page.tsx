import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceSettingsForm } from "@/components/circe/CirceSettingsForm";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Export" };

export default async function CirceExportPage() {
  const user = await requireApprovedAuth();
  const settings = await getOrCreateCirceSettings(user.id);
  return (
    <CirceShell backHref="/arcane-tools/circe/settings">
      <CircePageHeader title="Export" subtitle="Explicit export only — your data stays private until you choose." />
      <CirceHudPanel>
        <CirceSettingsForm settings={settings} />
      </CirceHudPanel>
    </CirceShell>
  );
}
