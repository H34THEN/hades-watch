import Link from "next/link";
import styles from "@/components/arcane-tools/oracle.module.css";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { cn } from "@/lib/utils";

type CharacterSummary = Pick<
  AuxiliaryPanzerCharacterDraft,
  | "id"
  | "characterName"
  | "speciesName"
  | "className"
  | "backgroundName"
  | "level"
  | "buildStatus"
  | "updatedAt"
  | "themeJson"
  | "avatar"
>;

export function CharacterDossierCard({ character }: { character: CharacterSummary & { id: string } }) {
  const status = character.buildStatus ?? "draft";
  const updated = character.updatedAt
    ? new Date(character.updatedAt).toLocaleDateString()
    : "—";

  return (
    <Link
      href={`/arcane-tools/auxiliary-panzer/characters/${character.id}`}
      className={styles.cardLink}
    >
      <article className={cn(styles.panel, styles.actionCard, "rounded-sm")}>
        <div className="flex items-start justify-between gap-2">
          <p className={styles.actionLabel}>Dossier</p>
          <StatusBadge status={status} />
        </div>
        <h2 className={styles.actionTitle}>{character.characterName || "Unnamed Operative"}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {[character.speciesName, character.className, character.backgroundName]
            .filter(Boolean)
            .join(" · ") || "No frame assigned yet"}
        </p>
        <div className={`${styles.previewStrip} mt-3`}>
          <span className={styles.previewChip}>Lv {character.level ?? 1}</span>
          {character.speciesName ? (
            <span className={styles.previewChip}>{character.speciesName}</span>
          ) : null}
          {character.className ? (
            <span className={styles.previewChip}>{character.className}</span>
          ) : null}
          {character.themeJson?.themeSlug ? (
            <span className={styles.previewChip}>{character.themeJson.themeSlug}</span>
          ) : null}
        </div>
        <p className="mt-3 font-mono text-xs text-muted-foreground">Updated {updated}</p>
      </article>
    </Link>
  );
}

function StatusBadge({ status }: { status: string }) {
  const label =
    status === "complete" ? "Complete" : status === "archived" ? "Archived" : "Draft";
  return (
    <span className="font-mono text-[0.6rem] tracking-widest uppercase text-muted-foreground">
      {label}
    </span>
  );
}
