import { RegulationStepFlow } from "@/components/circe/RegulationFlows";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";

const STEPS = [
  "find contact with the ground",
  "notice your hands",
  "soften your jaw if you can",
  "name one safe object nearby",
];

export const metadata = { title: "Body Anchor · CIRCE" };

export default async function BodyAnchorPage() {
  await requireApprovedAuth();
  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="Body Anchor" subtitle="Ground through contact and nearby safety." />
      <RegulationStepFlow regulationType="body-anchor" title="Body Anchor" steps={STEPS} />
    </CirceShell>
  );
}
