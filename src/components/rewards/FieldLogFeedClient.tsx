"use client";

import { useMemo, useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import type { PlayerTraceFilter, PlayerTraceItem } from "@/lib/rewards/reward-grant-types";
import { filterPlayerTrace } from "@/lib/rewards/reward-grant-types";
import { FieldLogCard } from "@/components/rewards/FieldLogCard";
import styles from "@/components/rewards/rewards.module.css";

const FILTERS: { id: PlayerTraceFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "missions", label: "Missions" },
  { id: "dead_drops", label: "Dead Drops" },
  { id: "daily_signals", label: "Daily Signals" },
  { id: "faction_calls", label: "Faction Calls" },
  { id: "public_works", label: "Public Works" },
  { id: "forum_quests", label: "Forum Quests" },
  { id: "guild_projects", label: "Guild Projects" },
  { id: "rewards", label: "Rewards" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "needs_revision", label: "Needs Revision" },
  { id: "rejected", label: "Rejected" },
];

interface FieldLogFeedClientProps {
  items: PlayerTraceItem[];
}

export function FieldLogFeedClient({ items }: FieldLogFeedClientProps) {
  const [filter, setFilter] = useState<PlayerTraceFilter>("all");

  const visible = useMemo(() => filterPlayerTrace(items, filter), [items, filter]);

  return (
    <div className={styles.rewardsModule}>
      <div className={styles.filterRow}>
        {FILTERS.map((f) => (
          <CommandButton
            key={f.id}
            size="sm"
            variant={filter === f.id ? "default" : "outline"}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </CommandButton>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="font-mono text-sm text-muted-foreground">
          No traces in this filter yet. Complete a Daily Signal, Faction Call, Public Works task,
          mission, or Dead Drop to begin your record.
        </p>
      ) : (
        <div className={styles.traceList}>
          {visible.map((item) => (
            <FieldLogCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
