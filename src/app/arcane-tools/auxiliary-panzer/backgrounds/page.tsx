import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { AuxiliaryPanzerCatalogGrid } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerCatalogGrid";
import { requireApprovedAuth } from "@/lib/auth/session";
import { AUXILIARY_PANZER_BACKGROUNDS } from "@/lib/arcane-tools/auxiliary-panzer/seed-data";

export const metadata = {
  title: "Origin Files · AUXILIARY PANZER",
};

export default async function AuxiliaryPanzerBackgroundsPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="Origin Files"
          subtitle="Browse background options with personality prompt seeds."
        />
        <AuxiliaryPanzerNav />
        <AuxiliaryPanzerCatalogGrid
          items={AUXILIARY_PANZER_BACKGROUNDS.filter((b) => b.enabled)}
          emptyLabel="No origin files available."
        />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
