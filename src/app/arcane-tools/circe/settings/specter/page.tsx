import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceSpecterSettingsForm } from "@/components/circe/CirceSpecterSettingsForm";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Specter Settings" };

export default async function CirceSpecterSettingsPage() {
  const user = await requireApprovedAuth();
  const settings = await getOrCreateCirceSettings(user.id);

  return (
    <CirceShell backHref="/arcane-tools/circe/settings">
      <CircePageHeader
        title="CIRCE Specter // Companion Signal"
        subtitle="Choose how the CIRCE companion presence appears in your private tool."
      />
      <CirceHudPanel title="specter.preferences">
        <CirceSpecterSettingsForm settings={settings} />
      </CirceHudPanel>
    </CirceShell>
  );
}
