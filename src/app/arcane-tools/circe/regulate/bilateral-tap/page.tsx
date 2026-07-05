import { BilateralTapPacer } from "@/components/circe/RegulationFlows";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "Bilateral Tap · CIRCE" };

export default async function BilateralTapPage({
  searchParams,
}: {
  searchParams: Promise<{ sourceEntryId?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { sourceEntryId } = await searchParams;
  const settings = await getOrCreateCirceSettings(user.id);
  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="Bilateral Tap Visual Pacer" subtitle="Follow the pulse if useful." />
      <BilateralTapPacer
        reducedMotion={settings.reducedMotion}
        lowStim={settings.lowStimulationMode}
        sourceEntryId={sourceEntryId}
      />
    </CirceShell>
  );
}
