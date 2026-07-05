"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { CircePatternObservation, CirceReviewFilter, CircePatternCategory } from "@/lib/circe/types";
import type { CirceStrandSummary } from "@/lib/circe/color-strands";
import { PatternObservationCard } from "@/components/circe/PatternBodyMap";
import { CirceMiniGraph } from "@/components/circe/CirceMiniGraph";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

const RANGES: { id: CirceReviewFilter; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "all", label: "All" },
];

const CATEGORIES: { id: CircePatternCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "body", label: "Body" },
  { id: "tone", label: "Tone" },
  { id: "color", label: "Color" },
  { id: "intensity", label: "Intensity" },
  { id: "regulation", label: "Regulation" },
];

export function PatternsClient({
  observations,
  summary,
  bodyMini = [],
}: {
  observations: CircePatternObservation[];
  summary?: CirceStrandSummary;
  bodyMini?: { label: string; value: number }[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const range = (searchParams.get("range") as CirceReviewFilter) || "week";
  const category = (searchParams.get("category") as CircePatternCategory) || "all";

  function setParam(key: string, value: string) {
    const p = new URLSearchParams(searchParams.toString());
    p.set(key, value);
    router.push(`/arcane-tools/circe/patterns?${p.toString()}`);
  }

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">This is only an observation.</p>

      <div className={styles.filterSection}>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Range</p>
        <div className={styles.chipGrid}>
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={cn(styles.chip, range === r.id && styles.chipSelected)}
              onClick={() => setParam("range", r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.filterSection}>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Category</p>
        <div className={styles.chipGrid}>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={cn(styles.chip, category === c.id && styles.chipSelected)}
              onClick={() => setParam("category", c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {summary && summary.totalEntries > 0 ? (
        <div className={`${styles.grid} mb-6`}>
          {summary.colorFamilyCounts.length > 0 ? (
            <article className={`${styles.panel} rounded-sm p-4`}>
              <p className={styles.sectionLabel}>Color families</p>
              <CirceMiniGraph
                items={summary.colorFamilyCounts.slice(0, 5).map((c) => ({
                  label: c.family,
                  value: c.count,
                }))}
              />
            </article>
          ) : null}
          {bodyMini.length > 0 ? (
            <article className={`${styles.panel} rounded-sm p-4`}>
              <p className={styles.sectionLabel}>Body areas</p>
              <CirceMiniGraph items={bodyMini} />
            </article>
          ) : null}
          {summary.strongestIntensity != null ? (
            <article className={`${styles.panel} rounded-sm p-4`}>
              <p className={styles.sectionLabel}>Strongest signal</p>
              <p className="font-mono text-2xl text-primary">{summary.strongestIntensity}</p>
              <p className="mt-2 text-xs text-muted-foreground">This is only an observation.</p>
            </article>
          ) : null}
        </div>
      ) : null}

      {observations.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No patterns in this view yet. Quiet records are allowed.
        </p>
      ) : (
        <div className="grid gap-3">
          {observations.map((o) => (
            <PatternObservationCard key={o.id} observation={o} />
          ))}
        </div>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        <Link href="/arcane-tools/circe/review" className="text-primary hover:underline">
          Open review
        </Link>
        {" · "}
        <Link href="/arcane-tools/circe/strands" className="text-primary hover:underline">
          Color strands
        </Link>
      </p>
    </div>
  );
}
