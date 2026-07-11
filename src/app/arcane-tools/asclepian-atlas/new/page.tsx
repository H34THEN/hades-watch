import { PageShell } from "@/components/layout/PageShell";
import {
  AsclepianAtlasPageHeader,
  AsclepianAtlasShell,
} from "@/components/arcane-tools/asclepian-atlas/AsclepianAtlasShell";
import { AsclepianEntryFormClient } from "@/components/arcane-tools/asclepian-atlas/AsclepianEntryFormClient";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateAsclepianAtlasSettings } from "@/lib/arcane-tools/asclepian-atlas/queries";
import type { AsclepianCheckInType } from "@/lib/arcane-tools/asclepian-atlas/types";

export const metadata = { title: "New Check-In // ASCLEPIAN ATLAS" };

export default async function AsclepianAtlasNewPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const user = await requireApprovedAuth();
  const settings = await getOrCreateAsclepianAtlasSettings(user.id);
  const { mode } = await searchParams;
  const initialCheckInType = (mode as AsclepianCheckInType | undefined) ?? "full_body_check_in";

  return (
    <PageShell variant="dashboard" scanlines>
      <AsclepianAtlasShell lowStim={settings.lowStimulation} highContrast={settings.highContrast}>
        <AsclepianAtlasPageHeader title="New Check-In" subtitle="Map where your body is speaking." />
        <AsclepianEntryFormClient settings={settings} initialCheckInType={initialCheckInType} />
      </AsclepianAtlasShell>
    </PageShell>
  );
}
