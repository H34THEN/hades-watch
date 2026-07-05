import { RegulationStepFlow } from "@/components/circe/RegulationFlows";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

const STEPS = [
  "less input now",
  "choose one anchor",
  "soften the screen if needed",
  "notice one safe object",
  "no words needed",
];

export const metadata = { title: "Sensory Reset · CIRCE" };

export default async function SensoryResetPage({
  searchParams,
}: {
  searchParams: Promise<{ sourceEntryId?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { sourceEntryId } = await searchParams;
  const settings = await getOrCreateCirceSettings(user.id);
  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="Sensory Reset" subtitle="Less input now. One anchor at a time." />
      <RegulationStepFlow
        regulationType="sensory-reset"
        title="Sensory Reset"
        steps={STEPS}
        dimMode
        sourceEntryId={sourceEntryId}
        lowStim={settings.lowStimulationMode}
      />
    </CirceShell>
  );
}
