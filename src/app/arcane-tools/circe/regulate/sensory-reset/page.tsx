import { RegulationStepFlow } from "@/components/circe/RegulationFlows";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";

const STEPS = [
  "less input now",
  "choose one anchor",
  "soften the screen if needed",
  "notice one safe object",
  "no words needed",
];

export const metadata = { title: "Sensory Reset · CIRCE" };

export default async function SensoryResetPage() {
  await requireApprovedAuth();
  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="Sensory Reset" subtitle="Less input now. One anchor at a time." />
      <RegulationStepFlow regulationType="sensory-reset" title="Sensory Reset" steps={STEPS} dimMode />
    </CirceShell>
  );
}
