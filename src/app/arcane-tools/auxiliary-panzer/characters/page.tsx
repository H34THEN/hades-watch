import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerShell,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import { CharacterListClient } from "@/components/arcane-tools/auxiliary-panzer/CharacterListClient";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listAuxiliaryPanzerCharacters, type AuxiliaryPanzerCharacterRow } from "@/lib/arcane-tools/auxiliary-panzer/queries";
import { rowToCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/schema";

export const metadata = {
  title: "Dossiers · AUXILIARY PANZER",
};

export default async function AuxiliaryPanzerCharactersPage() {
  const user = await requireApprovedAuth();
  const rows = await listAuxiliaryPanzerCharacters(user.id, { includeArchived: true });
  const characters = rows.map((row: AuxiliaryPanzerCharacterRow) => ({ ...rowToCharacterDraft(row), id: row.id }));

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="Character Dossiers"
          subtitle="Browse and manage your saved character sheets."
        />
        <AuxiliaryPanzerNav />

        <div className="mb-6">
          <Link href="/arcane-tools/auxiliary-panzer/builder" className={styles.chip}>
            + New dossier
          </Link>
        </div>

        <CharacterListClient characters={characters} />
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
