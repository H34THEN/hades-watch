import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { AuxiliaryPanzerCatalogGrid } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerCatalogGrid";
import { requireApprovedAuth } from "@/lib/auth/session";
import { AUXILIARY_PANZER_CLASSES } from "@/lib/arcane-tools/auxiliary-panzer/seed-data";

export const metadata = {
  title: "Class Engines · AUXILIARY PANZER",
};

export default async function AuxiliaryPanzerClassesPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="Class Engines"
          subtitle="Browse available class options. Feature placeholders are user-customizable."
        />
        <AuxiliaryPanzerNav />
        <AuxiliaryPanzerCatalogGrid
          items={AUXILIARY_PANZER_CLASSES.filter((c) => c.enabled)}
          emptyLabel="No class engines available."
        />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
