import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { SigilveinSafetyNotice } from "@/components/arcane-tools/sigilvein/SigilveinSafetyNotice";
import { SigilveinSettingsForm } from "@/components/arcane-tools/sigilvein/SigilveinSettingsForm";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "SIGILVEIN — Settings" };

export default async function SigilveinSettingsPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein" backLabel="SIGILVEIN">
        <OraclePageHeader title="Settings" subtitle="Local preferences for casting and display." />
        <SigilveinSafetyNotice compact />
        <div className="mt-6">
          <SigilveinSettingsForm />
        </div>
      </OracleShell>
    </PageShell>
  );
}
