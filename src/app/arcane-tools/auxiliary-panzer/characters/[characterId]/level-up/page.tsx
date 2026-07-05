import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { LevelUpProtocol } from "@/components/arcane-tools/auxiliary-panzer/LevelUpProtocol";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getAuxiliaryPanzerCharacter } from "@/lib/arcane-tools/auxiliary-panzer/queries";
import { rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";

export const metadata = {
  title: "Advance Protocol · AUXILIARY PANZER",
};

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerLevelUpPage({ params }: Props) {
  const user = await requireApprovedAuth();
  const { characterId } = await params;
  const row = await getAuxiliaryPanzerCharacter(user.id, characterId);
  if (!row) notFound();

  const draft = rowToCharacterDraft(row);

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="ADVANCE PROTOCOL"
          subtitle="Guided level-up without a full rebuild."
        />
        <AuxiliaryPanzerNav />
        <LevelUpProtocol characterId={characterId} initialDraft={{ ...draft, id: characterId }} />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
