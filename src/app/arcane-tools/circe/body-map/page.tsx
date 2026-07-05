import Link from "next/link";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { BodyMapClient } from "@/components/circe/BodyMapClient";
import { CirceShell } from "@/components/circe/CirceShell";
import styles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceBodyMapForUser } from "@/lib/circe/queries";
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
  const rows = await getCirceBodyMapForUser(user.id, filter);
  const scoreMax = maxScore(rows);

  return (
    <CirceShell>
      <CircePageHeader title="Body Map" subtitle="No need to decide what it means." />
      <div className={`${styles.chipGrid} mb-4`}>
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
      <CirceHudPanel title="body.signals">
        <BodyMapClient rows={rows} maxScore={scoreMax} filter={filter} />
      </CirceHudPanel>
    </CirceShell>
  );
}
