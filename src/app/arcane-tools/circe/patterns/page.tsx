import { Suspense } from "react";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { PatternsClient } from "@/components/circe/PatternsClient";
import { CircePrivacyNotice } from "@/components/circe/CircePrivacyNotice";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { computeBodyMapRows } from "@/lib/circe/body-map";
import { summarizeStrand, toStrandEntry } from "@/lib/circe/color-strands";
import { computePatterns } from "@/lib/circe/patterns";
import { listCirceEntriesForUser } from "@/lib/circe/queries";
import { computeSupportPatterns } from "@/lib/circe/support-patterns";
import type { CircePatternCategory, CircePatternObservation, CirceReviewFilter } from "@/lib/circe/types";

export const metadata = { title: "CIRCE Patterns" };

export default async function CircePatternsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; category?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { range: rawRange, category: rawCategory } = await searchParams;
  const range = (["today", "week", "month", "all"].includes(rawRange ?? "")
    ? rawRange
    : "week") as CirceReviewFilter;
  const category = (["all", "body", "tone", "color", "intensity", "regulation"].includes(rawCategory ?? "")
    ? rawCategory
    : "all") as CircePatternCategory;

  const entries = await listCirceEntriesForUser(user.id, range, 100);
  const periodLabel =
    range === "today"
      ? "today"
      : range === "yesterday"
        ? "yesterday"
        : range === "week"
          ? "this week"
          : range === "month"
            ? "this month"
            : "in your records";

  const baseObservations = computePatterns(entries, periodLabel, category);
  const supportPatterns =
    category === "all" || category === "regulation"
      ? computeSupportPatterns(entries, periodLabel)
      : [];
  const supportObservations: CircePatternObservation[] = supportPatterns.map((p, i) => ({
    id: `support-${p.type}-${i}`,
    category: "regulation" as const,
    label: p.body,
    detail: p.disclaimer,
    reviewHref: p.reviewHref,
  }));
  const observations = [...baseObservations, ...supportObservations];

  const strandEntries = entries.map(toStrandEntry);
  const summary = summarizeStrand(strandEntries, range);
  const bodyMini = computeBodyMapRows(entries)
    .slice(0, 5)
    .map((r) => ({ label: r.bodyArea, value: r.count }));

  return (
    <CirceShell>
      <CircePageHeader title="Patterns" subtitle="This is only an observation." />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading patterns…</p>}>
        <PatternsClient observations={observations} summary={summary} bodyMini={bodyMini} />
      </Suspense>
      <div className="mt-6">
        <CircePrivacyNotice />
      </div>
    </CirceShell>
  );
}
