import { PageShell } from "@/components/layout/PageShell";
import {
  AsclepianAtlasPageHeader,
  AsclepianAtlasShell,
} from "@/components/arcane-tools/asclepian-atlas/AsclepianAtlasShell";
import { AsclepianHistoryList } from "@/components/arcane-tools/asclepian-atlas/AsclepianHistoryList";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  getOrCreateAsclepianAtlasSettings,
  listAsclepianAtlasEntries,
} from "@/lib/arcane-tools/asclepian-atlas/queries";

export const metadata = { title: "History // ASCLEPIAN ATLAS" };

export default async function AsclepianAtlasHistoryPage() {
  const user = await requireApprovedAuth();
  const [settings, entries] = await Promise.all([
    getOrCreateAsclepianAtlasSettings(user.id),
    listAsclepianAtlasEntries(user.id, { limit: 100 }),
  ]);

  return (
    <PageShell variant="dashboard" scanlines>
      <AsclepianAtlasShell lowStim={settings.lowStimulation} highContrast={settings.highContrast}>
        <AsclepianAtlasPageHeader title="Entry History" subtitle="Private records — yours alone." />
        <AsclepianHistoryList entries={entries} />
      </AsclepianAtlasShell>
    </PageShell>
  );
}
