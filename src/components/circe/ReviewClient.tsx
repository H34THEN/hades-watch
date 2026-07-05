"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { CirceEntry } from "@/generated/prisma/client";
import type { CirceReviewFilter, CirceReviewQuery } from "@/lib/circe/types";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import { CirceDisplayModeSwitcher } from "@/components/circe/CirceDisplayModeSwitcher";
import type { CirceDisplayMode } from "@/lib/circe/display-settings";
import { MemoryTimeline } from "@/components/circe/MemoryTimeline";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";
import { CommandButton } from "@/components/terminal/CommandButton";

const DATE_FILTERS: { id: CirceReviewFilter; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "all", label: "All" },
];

type FilterOptions = {
  bodyAreas: string[];
  bodySensations: string[];
  emotionalTones: string[];
  emotionL1Families: string[];
  colorFamilies: string[];
  colorTemperatures: string[];
};

function buildHref(query: CirceReviewQuery): string {
  const params = new URLSearchParams();
  if (query.filter && query.filter !== "all") params.set("filter", query.filter);
  if (query.localDate) params.set("localDate", query.localDate);
  if (query.bodyArea) params.set("bodyArea", query.bodyArea);
  if (query.bodySensation) params.set("bodySensation", query.bodySensation);
  if (query.emotionalTone) params.set("emotionalTone", query.emotionalTone);
  if (query.emotionL1) params.set("emotionL1", query.emotionL1);
  if (query.colorFamily) params.set("colorFamily", query.colorFamily);
  if (query.colorTemperature) params.set("colorTemperature", query.colorTemperature);
  if (query.intensityMin != null) params.set("intensityMin", String(query.intensityMin));
  if (query.intensityMax != null) params.set("intensityMax", String(query.intensityMax));
  if (query.entryMode) params.set("entryMode", query.entryMode);
  const qs = params.toString();
  return qs ? `/arcane-tools/circe/review?${qs}` : "/arcane-tools/circe/review";
}

function parseQuery(searchParams: URLSearchParams): CirceReviewQuery {
  const filter = searchParams.get("filter") as CirceReviewFilter | null;
  const intensityMin = searchParams.get("intensityMin");
  const intensityMax = searchParams.get("intensityMax");
  const entryMode = searchParams.get("entryMode");
  return {
    filter: filter && DATE_FILTERS.some((f) => f.id === filter) ? filter : "all",
    localDate: searchParams.get("localDate") || undefined,
    bodyArea: searchParams.get("bodyArea") || undefined,
    bodySensation: searchParams.get("bodySensation") || undefined,
    emotionalTone: searchParams.get("emotionalTone") || undefined,
    emotionL1: searchParams.get("emotionL1") || undefined,
    colorFamily: searchParams.get("colorFamily") || undefined,
    colorTemperature: searchParams.get("colorTemperature") || undefined,
    intensityMin: intensityMin ? Number(intensityMin) : undefined,
    intensityMax: intensityMax ? Number(intensityMax) : undefined,
  entryMode:
    entryMode === "BODY_CHECKIN" || entryMode === "REGULATION" || entryMode === "QUICK_NOTE"
      ? entryMode
      : undefined,
  };
}

function FilterChip({ label, active, href }: { label: string; active: boolean; href: string }) {
  return (
    <Link href={href} className={cn(styles.chip, active && styles.chipSelected)}>
      {label}
    </Link>
  );
}

export function ReviewClient({
  entries,
  count,
  filterOptions,
  lowStim = false,
  display,
  defaultLayout = "cards",
}: {
  entries: CirceEntry[];
  count: number;
  filterOptions: FilterOptions;
  lowStim?: boolean;
  display?: ResolvedCirceDisplay;
  defaultLayout?: CirceDisplayMode;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = parseQuery(searchParams);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [layout, setLayout] = useState<CirceDisplayMode>(defaultLayout);

  const hasExtraFilters =
    query.bodyArea ||
    query.bodySensation ||
    query.emotionalTone ||
    query.emotionL1 ||
    query.colorFamily ||
    query.colorTemperature ||
    query.intensityMin != null ||
    query.intensityMax != null ||
    query.entryMode;

  return (
    <div>
      <div className={styles.filterSection}>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Date</p>
        <div className={styles.chipGrid}>
          {DATE_FILTERS.map((f) => (
            <FilterChip
              key={f.id}
              label={f.label}
              active={(query.filter ?? "all") === f.id}
              href={buildHref({ ...query, filter: f.id })}
            />
          ))}
        </div>
      </div>

      <div className={styles.filterSection}>
        <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">Mode</p>
        <div className={styles.chipGrid}>
          <FilterChip
            label="All"
            active={!query.entryMode}
            href={buildHref({ ...query, entryMode: undefined })}
          />
          <FilterChip
            label="Check-in"
            active={query.entryMode === "BODY_CHECKIN"}
            href={buildHref({ ...query, entryMode: "BODY_CHECKIN" })}
          />
          <FilterChip
            label="Regulation"
            active={query.entryMode === "REGULATION"}
            href={buildHref({ ...query, entryMode: "REGULATION" })}
          />
          <FilterChip
            label="Quick Note"
            active={query.entryMode === "QUICK_NOTE"}
            href={buildHref({ ...query, entryMode: "QUICK_NOTE" })}
          />
        </div>
      </div>

      <button
        type="button"
        className="mb-3 text-sm text-primary hover:underline"
        onClick={() => setShowAdvanced((s) => !s)}
      >
        {showAdvanced ? "Hide filters" : "More filters"}
      </button>

      {showAdvanced ? (
        <div className="mb-4 space-y-3">
          {filterOptions.bodyAreas.length > 0 ? (
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Body area</p>
              <div className={styles.chipGrid}>
                {filterOptions.bodyAreas.map((a) => (
                  <FilterChip
                    key={a}
                    label={a}
                    active={query.bodyArea === a}
                    href={buildHref({ ...query, bodyArea: query.bodyArea === a ? undefined : a })}
                  />
                ))}
              </div>
            </div>
          ) : null}
          {filterOptions.emotionL1Families.length > 0 ? (
            <div>
              <p className="mb-1 text-xs text-muted-foreground">L1 family</p>
              <div className={styles.chipGrid}>
                {filterOptions.emotionL1Families.map((a) => (
                  <FilterChip
                    key={a}
                    label={a}
                    active={query.emotionL1 === a}
                    href={buildHref({ ...query, emotionL1: query.emotionL1 === a ? undefined : a })}
                  />
                ))}
              </div>
            </div>
          ) : null}
          {filterOptions.colorFamilies.length > 0 ? (
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Color family</p>
              <div className={styles.chipGrid}>
                {filterOptions.colorFamilies.map((a) => (
                  <FilterChip
                    key={a}
                    label={a}
                    active={query.colorFamily === a}
                    href={buildHref({ ...query, colorFamily: query.colorFamily === a ? undefined : a })}
                  />
                ))}
              </div>
            </div>
          ) : null}
          <div className={styles.chipGrid}>
            <FilterChip
              label="Strong (8+)"
              active={query.intensityMin === 8}
              href={buildHref({
                ...query,
                intensityMin: query.intensityMin === 8 ? undefined : 8,
              })}
            />
          </div>
        </div>
      ) : null}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>
          {count} entr{count === 1 ? "y" : "ies"}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/arcane-tools/circe/strands" className="text-primary hover:underline">
            Color strands
          </Link>
          <Link href="/arcane-tools/circe/journal" className="text-primary hover:underline">
            Journal
          </Link>
          <CirceDisplayModeSwitcher
            value={layout}
            onChange={setLayout}
            modes={["cards", "timeline", "compact", "signal_cards", "journal"]}
            compact
          />
          {hasExtraFilters ? (
            <CommandButton size="sm" variant="secondary" onClick={() => router.push("/arcane-tools/circe/review")}>
              Clear filters
            </CommandButton>
          ) : null}
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No entries match this signal. Nothing is wrong. You can widen the filters or go home.
        </p>
      ) : (
        <MemoryTimeline
          entries={entries}
          lowStim={lowStim}
          layout={
            layout === "journal"
              ? "cards"
              : layout === "signal_cards"
                ? "signal_cards"
                : layout === "timeline"
                  ? "timeline"
                  : layout === "compact"
                    ? "compact"
                    : "cards"
          }
          display={display}
        />
      )}
    </div>
  );
}
