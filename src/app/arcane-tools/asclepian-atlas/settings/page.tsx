import { PageShell } from "@/components/layout/PageShell";
import {
  AsclepianAtlasPageHeader,
  AsclepianAtlasShell,
} from "@/components/arcane-tools/asclepian-atlas/AsclepianAtlasShell";
import { AsclepianSettingsForm } from "@/components/arcane-tools/asclepian-atlas/AsclepianSettingsForm";
import { AsclepianSafetyNotice } from "@/components/arcane-tools/asclepian-atlas/AsclepianSafetyNotice";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateAsclepianAtlasSettings } from "@/lib/arcane-tools/asclepian-atlas/queries";

export const metadata = { title: "Settings // ASCLEPIAN ATLAS" };

export default async function AsclepianAtlasSettingsPage() {
  const user = await requireApprovedAuth();
  const settings = await getOrCreateAsclepianAtlasSettings(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <AsclepianAtlasShell lowStim={settings.lowStimulation} highContrast={settings.highContrast}>
        <AsclepianAtlasPageHeader title="Atlas Settings" subtitle="Privacy, display, and export preferences." />
        <AsclepianSafetyNotice compact />
        <AsclepianSettingsForm initial={settings} />
      </AsclepianAtlasShell>
    </PageShell>
  );
}
