import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { AuxiliaryPanzerCatalogGrid } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerCatalogGrid";
import { requireApprovedAuth } from "@/lib/auth/session";
import { AUXILIARY_PANZER_SPECIES } from "@/lib/arcane-tools/auxiliary-panzer/seed-data";

export const metadata = {
  title: "Species Frames · AUXILIARY PANZER",
};

export default async function AuxiliaryPanzerSpeciesPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="Species Frames"
          subtitle="Browse available species options for your dossier. Summaries are generic and customizable."
        />
        <AuxiliaryPanzerNav />
        <AuxiliaryPanzerCatalogGrid
          items={AUXILIARY_PANZER_SPECIES.filter((s) => s.enabled)}
          emptyLabel="No species frames available."
        />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
