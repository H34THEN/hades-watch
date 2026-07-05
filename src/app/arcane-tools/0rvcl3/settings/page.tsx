import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { OracleSafetyNotice } from "@/components/arcane-tools/OracleSafetyNotice";
import { OracleSettingsForm } from "@/components/arcane-tools/OracleSettingsForm";
import { OracleDeckStatus } from "@/components/arcane-tools/OracleDeckStatus";
import { OracleExportForm } from "@/components/arcane-tools/OracleExportForm";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "0RVCL3 Settings" };

export default async function Orvcl3SettingsPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell>
        <OraclePageHeader title="Settings" subtitle="Reader preferences stored locally in this browser." />
        <div className={`${styles.panel} rounded-sm`}>
          <OracleSettingsForm />
        </div>
        <div className="mt-6 space-y-6">
          <OracleDeckStatus />
          <OracleExportForm />
        </div>
        <div className="mt-6">
          <OracleSafetyNotice compact />
        </div>
      </OracleShell>
    </PageShell>
  );
}
