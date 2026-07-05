"use client";

import { useState } from "react";
import type { CirceCodexEntry } from "@/lib/circe/codex";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { CirceCodexCard } from "@/components/circe/CirceCodexCard";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

export function CodexClient({
  entries,
  l1Families,
  display,
  initialL1,
}: {
  entries: CirceCodexEntry[];
  l1Families: string[];
  display: ResolvedCirceDisplay;
  initialL1?: string;
}) {
  const [l1, setL1] = useState(initialL1 ?? "");
  const [q, setQ] = useState("");

  const filtered = entries.filter((e) => {
    if (l1 && e.l1 !== l1) return false;
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      if (
        !e.l1.toLowerCase().includes(needle) &&
        !e.l2.toLowerCase().includes(needle) &&
        !e.l3.toLowerCase().includes(needle)
      ) {
        return false;
      }
    }
    return true;
  });

  const used = filtered.filter((e) => e.usageCount > 0);

  return (
    <div>
      <input
        type="search"
        placeholder="Search codex…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="mb-4 w-full border border-border bg-background/60 px-3 py-2.5 text-sm"
      />

      <div className={styles.chipGrid}>
        <button type="button" className={cn(styles.chip, !l1 && styles.chipSelected)} onClick={() => setL1("")}>
          All families
        </button>
        {l1Families.map((f) => (
          <button
            key={f}
            type="button"
            className={cn(styles.chip, l1 === f && styles.chipSelected)}
            onClick={() => setL1(l1 === f ? "" : f)}
          >
            {f}
          </button>
        ))}
      </div>

      <p className="my-4 text-sm text-muted-foreground">
        {filtered.length} tone{filtered.length === 1 ? "" : "s"} · {used.length} in your private entries
      </p>

      <div className={styles.cardDeckGrid}>
        {filtered.slice(0, 60).map((e) => (
          <CirceCodexCard key={e.id} entry={e} display={display} />
        ))}
      </div>
    </div>
  );
}
