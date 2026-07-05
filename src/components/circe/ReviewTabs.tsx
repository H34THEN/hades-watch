"use client";

import Link from "next/link";
import type { CirceEntry } from "@/generated/prisma/client";
import type { CirceReviewFilter } from "@/lib/circe/types";
import { MemoryTimeline } from "@/components/circe/MemoryTimeline";
import styles from "@/components/circe/circe.module.css";

const FILTERS: { id: CirceReviewFilter; label: string; href: string }[] = [
  { id: "today", label: "Today", href: "/arcane-tools/circe/review?filter=today" },
  { id: "yesterday", label: "Yesterday", href: "/arcane-tools/circe/review?filter=yesterday" },
  { id: "week", label: "This Week", href: "/arcane-tools/circe/review?filter=week" },
  { id: "month", label: "This Month", href: "/arcane-tools/circe/review?filter=month" },
  { id: "all", label: "All Entries", href: "/arcane-tools/circe/review?filter=all" },
];

export function ReviewTabs({ active, entries }: { active: CirceReviewFilter; entries: CirceEntry[] }) {
  return (
    <div>
      <div className={`${styles.chipGrid} mb-4`}>
        {FILTERS.map((f) => (
          <Link
            key={f.id}
            href={f.href}
            className={`${styles.chip} ${active === f.id ? styles.chipSelected : ""}`}
          >
            {f.label}
          </Link>
        ))}
      </div>
      <MemoryTimeline entries={entries} />
    </div>
  );
}
