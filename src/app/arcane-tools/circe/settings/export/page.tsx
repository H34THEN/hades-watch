import { CirceExportForm } from "@/components/circe/CirceExportForm";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "CIRCE Export" };

export default async function CirceExportPage() {
  await requireApprovedAuth();
  return (
    <CirceShell backHref="/arcane-tools/circe/settings">
      <CircePageHeader title="Export" subtitle="Explicit export only — your data stays private until you choose." />
      <CirceHudPanel>
        <CirceExportForm />
      </CirceHudPanel>
    </CirceShell>
  );
}
