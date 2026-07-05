"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import {
  archiveAuxiliaryPanzerCharacterAction,
  cloneAuxiliaryPanzerCharacterAction,
  deleteAuxiliaryPanzerCharacterAction,
} from "@/lib/actions/auxiliary-panzer";
import { cn } from "@/lib/utils";

type Props = {
  characterId: string;
  variant?: "detail" | "compact";
  isArchived?: boolean;
};

export function CharacterQuickActions({
  characterId,
  variant = "detail",
  isArchived = false,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: boolean; error?: string; data?: unknown }>) {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        alert(result.error ?? "Action failed.");
        return;
      }
      if (result.data && typeof result.data === "object" && "characterId" in result.data) {
        const data = result.data as { characterId?: string };
        if (data.characterId) {
          router.push(`/arcane-tools/auxiliary-panzer/characters/${data.characterId}`);
          return;
        }
      }
      router.refresh();
    });
  }

  const links = [
    { href: `/arcane-tools/auxiliary-panzer/characters/${characterId}/play`, label: "Play" },
    { href: `/arcane-tools/auxiliary-panzer/builder/${characterId}`, label: "Edit" },
    { href: `/arcane-tools/auxiliary-panzer/characters/${characterId}/level-up`, label: "Level Up" },
    { href: `/arcane-tools/auxiliary-panzer/characters/${characterId}/export`, label: "Export" },
    { href: `/arcane-tools/auxiliary-panzer/characters/${characterId}/print`, label: "Print" },
    { href: `/arcane-tools/auxiliary-panzer/characters/${characterId}/notes`, label: "Notes" },
  ];

  return (
    <div className={cn("flex flex-wrap gap-2", variant === "compact" && "text-xs")}>
      {links.map((link) => (
        <Link key={link.href} href={link.href} className={styles.chip}>
          {link.label}
        </Link>
      ))}
      <button
        type="button"
        className={styles.chip}
        disabled={pending}
        onClick={() => run(() => cloneAuxiliaryPanzerCharacterAction(characterId))}
      >
        Clone
      </button>
      <button
        type="button"
        className={styles.chip}
        disabled={pending}
        onClick={() =>
          run(() => archiveAuxiliaryPanzerCharacterAction(characterId, !isArchived))
        }
      >
        {isArchived ? "Unarchive" : "Archive"}
      </button>
      <button
        type="button"
        className={cn(styles.chip, "text-destructive")}
        disabled={pending}
        onClick={() => {
          if (!confirm("Soft-delete this dossier? You can restore from admin backup if needed.")) return;
          run(async () => {
            const result = await deleteAuxiliaryPanzerCharacterAction(characterId);
            if (result.ok) router.push("/arcane-tools/auxiliary-panzer/characters");
            return result;
          });
        }}
      >
        Delete
      </button>
    </div>
  );
}
