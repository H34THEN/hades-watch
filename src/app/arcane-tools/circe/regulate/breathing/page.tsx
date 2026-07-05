import { BreathingPacer } from "@/components/circe/BreathingPacer";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "Breathing · CIRCE" };

export default async function BreathingPage({
  searchParams,
}: {
  searchParams: Promise<{ sourceEntryId?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { sourceEntryId } = await searchParams;
  const settings = await getOrCreateCirceSettings(user.id);
  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="Breathing" subtitle="Inhale 4 · Hold 2 · Exhale 6 · 3 rounds default." />
      <BreathingPacer
        sourceEntryId={sourceEntryId}
        lowStim={settings.lowStimulationMode}
        reducedMotion={settings.reducedMotion}
      />
    </CirceShell>
  );
}
