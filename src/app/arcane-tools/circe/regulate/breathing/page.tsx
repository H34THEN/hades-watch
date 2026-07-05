import { BreathingPacer } from "@/components/circe/BreathingPacer";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "Breathing · CIRCE" };

export default async function BreathingPage() {
  await requireApprovedAuth();
  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="Breathing" subtitle="Inhale 4 · Hold 2 · Exhale 6 · 3 rounds default." />
      <BreathingPacer />
    </CirceShell>
  );
}
