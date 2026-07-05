import { CirceDisplaySettingsForm } from "@/components/circe/CirceDisplaySettingsForm";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Display Settings" };

export default async function CirceDisplaySettingsPage() {
  const user = await requireApprovedAuth();
  const settings = await getOrCreateCirceSettings(user.id);

  return (
    <CirceShell backHref="/arcane-tools/circe/settings">
      <CircePageHeader title="CIRCE Display // HUD Outline" subtitle="Customize how CIRCE visualizations look." />
      <CirceHudPanel title="display.preferences">
        <CirceDisplaySettingsForm settings={settings} />
      </CirceHudPanel>
    </CirceShell>
  );
}
