import { RegulationStepFlow } from "@/components/circe/RegulationFlows";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

const STEPS = [
  "find contact with the ground",
  "notice your hands",
  "soften your jaw if you can",
  "name one safe object nearby",
];

export const metadata = { title: "Body Anchor · CIRCE" };

export default async function BodyAnchorPage({
  searchParams,
}: {
  searchParams: Promise<{ sourceEntryId?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { sourceEntryId } = await searchParams;
  const settings = await getOrCreateCirceSettings(user.id);
  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="Body Anchor" subtitle="Ground through contact and nearby safety." />
      <RegulationStepFlow
        regulationType="body-anchor"
        title="Body Anchor"
        steps={STEPS}
        sourceEntryId={sourceEntryId}
        lowStim={settings.lowStimulationMode}
      />
    </CirceShell>
  );
}
