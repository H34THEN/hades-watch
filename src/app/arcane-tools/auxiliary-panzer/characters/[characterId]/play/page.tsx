import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { PlayTableMode } from "@/components/arcane-tools/auxiliary-panzer/PlayTableMode";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getAuxiliaryPanzerCharacter } from "@/lib/arcane-tools/auxiliary-panzer/queries";
import { rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";

export const metadata = {
  title: "Play Table Mode · AUXILIARY PANZER",
};

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerPlayPage({ params }: Props) {
  const user = await requireApprovedAuth();
  const { characterId } = await params;
  const row = await getAuxiliaryPanzerCharacter(user.id, characterId);
  if (!row) notFound();

  const draft = rowToCharacterDraft(row);

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell lowStim>
        <AuxiliaryPanzerPageHeader
          title="PLAY TABLE MODE"
          subtitle="A table-ready Auxiliary Panzer dossier for live sessions."
        />
        <AuxiliaryPanzerNav />
        <PlayTableMode characterId={characterId} initialDraft={{ ...draft, id: characterId }} />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
