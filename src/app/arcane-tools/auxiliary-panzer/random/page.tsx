import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerSafetyNotice,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { RandomCharacterBuilder } from "@/components/arcane-tools/auxiliary-panzer/RandomCharacterBuilder";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = {
  title: "Random Build · AUXILIARY PANZER",
};

export default async function AuxiliaryPanzerRandomPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="Guided Random Build"
          subtitle="Roll character elements with controlled randomization, then edit before saving."
        />
        <AuxiliaryPanzerNav />
        <AuxiliaryPanzerSafetyNotice compact />
        <RandomCharacterBuilder />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
