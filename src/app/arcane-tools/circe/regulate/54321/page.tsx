import { RegulationStepFlow } from "@/components/circe/RegulationFlows";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

const STEPS = [
  "notice 5 things you can see",
  "notice 4 things you can feel",
  "notice 3 things you can hear",
  "notice 2 things you can smell",
  "notice 1 taste, or imagine one",
];

export const metadata = { title: "5-4-3-2-1 · CIRCE" };

export default async function Grounding54321Page({
  searchParams,
}: {
  searchParams: Promise<{ sourceEntryId?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { sourceEntryId } = await searchParams;
  const settings = await getOrCreateCirceSettings(user.id);
  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="5-4-3-2-1 Grounding" subtitle="Notice senses one count at a time." />
      <RegulationStepFlow
        regulationType="54321"
        title="5-4-3-2-1"
        steps={STEPS}
        sourceEntryId={sourceEntryId}
        lowStim={settings.lowStimulationMode}
      />
    </CirceShell>
  );
}
