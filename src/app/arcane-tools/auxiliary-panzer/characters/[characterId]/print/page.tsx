import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { PrintCharacterSheet } from "@/components/arcane-tools/auxiliary-panzer/PrintCharacterSheet";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getAuxiliaryPanzerCharacter } from "@/lib/arcane-tools/auxiliary-panzer/queries";
import { rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";

export const metadata = {
  title: "Print Dossier · AUXILIARY PANZER",
};

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerPrintPage({ params }: Props) {
  const user = await requireApprovedAuth();
  const { characterId } = await params;
  const row = await getAuxiliaryPanzerCharacter(user.id, characterId);
  if (!row) notFound();

  const draft = rowToCharacterDraft(row);

  return (
    <PageShell variant="dashboard">
      <AuxiliaryPanzerShell lowStim>
        <AuxiliaryPanzerPageHeader
          title="PRINT DOSSIER"
          subtitle="Clean, low-ink character sheet for your table."
        />
        <PrintCharacterSheet draft={{ ...draft, id: characterId }} />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
