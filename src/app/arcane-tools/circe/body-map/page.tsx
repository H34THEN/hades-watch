import Link from "next/link";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { BodyMapClient } from "@/components/circe/BodyMapClient";
import { CirceShell } from "@/components/circe/CirceShell";
import styles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  getCirceBodyMapForUser,
  getOrCreateCirceSettings,
  listCirceEntriesForUser,
} from "@/lib/circe/queries";
import { toStrandEntry } from "@/lib/circe/color-strands";
import { maxScore } from "@/lib/circe/body-map";
import type { CirceBodyMapFilter } from "@/lib/circe/types";

export const metadata = { title: "CIRCE Body Map" };

const FILTERS: { id: CirceBodyMapFilter; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "all", label: "All" },
];

export default async function CirceBodyMapPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { filter: raw } = await searchParams;
  const filter =
    raw && FILTERS.some((f) => f.id === raw) ? (raw as CirceBodyMapFilter) : "week";
  const [rows, settings, recentEntries] = await Promise.all([
    getCirceBodyMapForUser(user.id, filter),
    getOrCreateCirceSettings(user.id),
    listCirceEntriesForUser(
      user.id,
      filter === "today" ? "today" : filter === "week" ? "week" : filter === "month" ? "month" : "all",
      12,
    ),
  ]);
  const scoreMax = maxScore(rows);
  const recentSignals = recentEntries
    .filter((e) => e.bodyArea && e.bodyArea !== "Skip")
    .slice(0, 8)
    .map(toStrandEntry);

  return (
    <CirceShell>
      <CircePageHeader title="Body Map" subtitle="No need to decide what it means." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className={`${styles.chipGrid} flex-1`}>
          {FILTERS.map((f) => (
            <Link
              key={f.id}
              href={`/arcane-tools/circe/body-map?filter=${f.id}`}
              className={`${styles.chip} ${filter === f.id ? styles.chipSelected : ""}`}
            >
              {f.label}
            </Link>
          ))}
        </div>
        <Link href="/arcane-tools/circe/strands" className="text-xs text-primary hover:underline">
          Color strands
        </Link>
      </div>
      <CirceHudPanel title="body.signals">
        <BodyMapClient
          rows={rows}
          maxScore={scoreMax}
          filter={filter}
          recentSignals={recentSignals}
          lowStim={settings.lowStimulationMode}
        />
      </CirceHudPanel>
    </CirceShell>
  );
}
