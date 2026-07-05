import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerSafetyNotice,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { CharacterBuilderWizard } from "@/components/arcane-tools/auxiliary-panzer/CharacterBuilderWizard";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = {
  title: "Build Console · AUXILIARY PANZER",
  description: "Create a new character dossier.",
};

export default async function AuxiliaryPanzerBuilderPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="Build Console"
          subtitle="Create a new character dossier step by step."
        />
        <AuxiliaryPanzerNav />
        <AuxiliaryPanzerSafetyNotice compact />
        <CharacterBuilderWizard />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
