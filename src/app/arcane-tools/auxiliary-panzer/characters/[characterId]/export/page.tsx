import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { ExportSheetPanel } from "@/components/arcane-tools/auxiliary-panzer/ExportSheetPanel";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getAuxiliaryPanzerCharacter } from "@/lib/arcane-tools/auxiliary-panzer/queries";
import { rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";

export const metadata = {
  title: "Export · AUXILIARY PANZER",
};

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerExportPage({ params }: Props) {
  const user = await requireApprovedAuth();
  const { characterId } = await params;
  const row = await getAuxiliaryPanzerCharacter(user.id, characterId);
  if (!row) notFound();

  const draft = rowToCharacterDraft(row);

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title={`Export: ${draft.characterName || "Dossier"}`}
          subtitle="Download your character sheet as JSON or Markdown."
        />
        <AuxiliaryPanzerNav />
        <Link href={`/arcane-tools/auxiliary-panzer/characters/${characterId}`} className={`${styles.chip} mb-4 inline-block`}>
          ← Back to dossier
        </Link>
        <ExportSheetPanel characterId={characterId} />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
