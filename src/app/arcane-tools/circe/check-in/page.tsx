import { CheckInFlow } from "@/components/circe/CheckInFlow";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceColorPresets } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Check-In" };

export default async function CirceCheckInPage() {
  await requireApprovedAuth();
  const colorPresets = await getCirceColorPresets();

  return (
    <CirceShell backHref="/arcane-tools/circe">
      <CircePageHeader title="Body Check-In" subtitle="Start with the body." />
      <CheckInFlow colorPresets={colorPresets} />
    </CirceShell>
  );
}
