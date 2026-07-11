import { PageShell } from "@/components/layout/PageShell";
import {
  AsclepianAtlasPageHeader,
  AsclepianAtlasShell,
} from "@/components/arcane-tools/asclepian-atlas/AsclepianAtlasShell";
import { AsclepianPatternSummaryView } from "@/components/arcane-tools/asclepian-atlas/AsclepianPatternSummary";
import { AsclepianSafetyNotice } from "@/components/arcane-tools/asclepian-atlas/AsclepianSafetyNotice";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  getAsclepianPatternSummaryForUser,
  getOrCreateAsclepianAtlasSettings,
} from "@/lib/arcane-tools/asclepian-atlas/queries";

export const metadata = { title: "Patterns // ASCLEPIAN ATLAS" };

export default async function AsclepianAtlasPatternsPage() {
  const user = await requireApprovedAuth();
  const [settings, summary] = await Promise.all([
    getOrCreateAsclepianAtlasSettings(user.id),
    getAsclepianPatternSummaryForUser(user.id),
  ]);

  return (
    <PageShell variant="dashboard" scanlines>
      <AsclepianAtlasShell lowStim={settings.lowStimulation} highContrast={settings.highContrast}>
        <AsclepianAtlasPageHeader title="Pattern Review" subtitle="What you recorded — not what it means." />
        <AsclepianSafetyNotice compact />
        <AsclepianPatternSummaryView summary={summary} />
      </AsclepianAtlasShell>
    </PageShell>
  );
}
