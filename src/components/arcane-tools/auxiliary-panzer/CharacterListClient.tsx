"use client";

import { useMemo, useState } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { CharacterDossierCard } from "@/components/arcane-tools/auxiliary-panzer/CharacterDossierCard";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { cn } from "@/lib/utils";

type CharacterRow = AuxiliaryPanzerCharacterDraft & { id: string };

type Props = {
  characters: CharacterRow[];
};

export function CharacterListClient({ characters }: Props) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "complete" | "archived">("all");
  const [showArchived, setShowArchived] = useState(false);

  const filtered = useMemo(() => {
    return characters.filter((c) => {
      if (!showArchived && c.buildStatus === "archived") return false;
      if (statusFilter !== "all" && c.buildStatus !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = [c.characterName, c.speciesName, c.className, c.backgroundName]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [characters, search, statusFilter, showArchived]);

  return (
    <div>
      <div className={`${styles.panel} rounded-sm mb-6 space-y-4`}>
        <label className="block">
          <span className={styles.sectionLabel}>Search dossiers</span>
          <input
            className={`${styles.input} mt-2`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, species, class…"
          />
        </label>

        <div>
          <p className={styles.sectionLabel}>Status</p>
          <div className={`${styles.chipGrid} mt-2`}>
            {(["all", "draft", "complete", "archived"] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={cn(styles.chip, statusFilter === s && styles.chipSelected)}
                onClick={() => setStatusFilter(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={showArchived} onChange={() => setShowArchived(!showArchived)} />
          Include archived dossiers
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No dossiers match your filters.</p>
      ) : (
        <div className={styles.grid}>
          {filtered.map((c) => (
            <CharacterDossierCard key={c.id} character={c} />
          ))}
        </div>
      )}
    </div>
  );
}
