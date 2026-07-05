import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerSafetyNotice,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { AuxiliaryPanzerSettingsForm } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerSettingsForm";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = {
  title: "Settings · AUXILIARY PANZER",
};

export default async function AuxiliaryPanzerSettingsPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="Settings"
          subtitle="Reader preferences stored locally in this browser."
        />
        <AuxiliaryPanzerNav />
        <div className={`${styles.panel} rounded-sm`}>
          <AuxiliaryPanzerSettingsForm />
        </div>
        <div className="mt-6">
          <AuxiliaryPanzerSafetyNotice compact />
        </div>
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
