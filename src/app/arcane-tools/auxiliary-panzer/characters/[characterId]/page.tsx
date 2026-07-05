import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { CharacterSheetView } from "@/components/arcane-tools/auxiliary-panzer/CharacterSheetView";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getAuxiliaryPanzerCharacter } from "@/lib/arcane-tools/auxiliary-panzer/queries";
import { rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";

export const metadata = {
  title: "Dossier · AUXILIARY PANZER",
};

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerCharacterPage({ params }: Props) {
  const user = await requireApprovedAuth();
  const { characterId } = await params;
  const row = await getAuxiliaryPanzerCharacter(user.id, characterId);
  if (!row) notFound();

  const draft = rowToCharacterDraft(row);

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title={draft.characterName || "Character Dossier"}
          subtitle="Table-ready character sheet view."
        />
        <AuxiliaryPanzerNav />
        <CharacterSheetView draft={{ ...draft, id: characterId }} />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
