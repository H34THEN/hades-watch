"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { OracleDeckCard } from "@/lib/arcane-tools/0rvcl3-types";
import { OracleCardFace } from "@/components/arcane-tools/OracleCardFace";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "major", label: "Major Arcana" },
  { id: "wands", label: "Wands" },
  { id: "cups", label: "Cups" },
  { id: "swords", label: "Swords" },
  { id: "pentacles", label: "Pentacles" },
] as const;

export function OracleDeckBrowser({ cards }: { cards: OracleDeckCard[] }) {
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list = cards;
    if (filter === "major") list = list.filter((c) => c.arcana === "major");
    else if (filter !== "all") list = list.filter((c) => c.suit === filter);
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.standardName.toLowerCase().includes(q) ||
        c.oracleTitle.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.toLowerCase().includes(q)),
    );
  }, [cards, filter, search]);

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">{cards.length} cards in the 0RVCL3 deck.</p>
      <input
        type="search"
        placeholder="Search by name, title, or keyword…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={cn(styles.input, "mb-4")}
      />
      <div className={styles.chipGrid}>
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={cn(styles.chip, filter === f.id && styles.chipSelected)}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <p className="my-4 text-sm text-muted-foreground">
        Showing {filtered.length} card{filtered.length === 1 ? "" : "s"}.
      </p>
      <div className={styles.deckGrid}>
        {filtered.map((card) => (
          <Link key={card.slug} href={`/arcane-tools/0rvcl3/deck/${card.slug}`} className={styles.cardLink}>
            <OracleCardFace card={card} compact />
          </Link>
        ))}
      </div>
    </div>
  );
}
