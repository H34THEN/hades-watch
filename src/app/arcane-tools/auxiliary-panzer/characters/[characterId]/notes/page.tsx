import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { SessionNotesPanel } from "@/components/arcane-tools/auxiliary-panzer/SessionNotesPanel";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getAuxiliaryPanzerCharacter } from "@/lib/arcane-tools/auxiliary-panzer/queries";
import { rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";

export const metadata = {
  title: "Session Log · AUXILIARY PANZER",
};

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerNotesPage({ params }: Props) {
  const user = await requireApprovedAuth();
  const { characterId } = await params;
  const row = await getAuxiliaryPanzerCharacter(user.id, characterId);
  if (!row) notFound();

  const draft = rowToCharacterDraft(row);

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="FIELD NOTES"
          subtitle="Private session log for your dossier."
        />
        <AuxiliaryPanzerNav />
        <SessionNotesPanel characterId={characterId} notes={draft.sessionNotesJson ?? []} />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
