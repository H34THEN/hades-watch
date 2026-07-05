import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "CIRCE Device Sync" };

export default async function CirceDevicePage() {
  await requireApprovedAuth();
  return (
    <CirceShell backHref="/arcane-tools/circe/settings">
      <CircePageHeader title="Device Sync" subtitle="Opt-in placeholder — web works standalone." />
      <CirceHudPanel accent>
        <p className="text-sm">Device sync will connect here later.</p>
        <p className="mt-2 text-sm text-muted-foreground">The web tool works standalone.</p>
        <p className="mt-4 text-xs text-muted-foreground">
          No voice, microphone, or automatic photo capture in this release.
        </p>
      </CirceHudPanel>
    </CirceShell>
  );
}
