import { Suspense } from "react";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { PatternsClient } from "@/components/circe/PatternsClient";
import { CircePrivacyNotice } from "@/components/circe/CircePrivacyNotice";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { computeBodyMapRows } from "@/lib/circe/body-map";
import { summarizeStrand, toStrandEntry } from "@/lib/circe/color-strands";
import { getCircePatternsForUser, listCirceEntriesForUser } from "@/lib/circe/queries";
import type { CircePatternCategory, CirceReviewFilter } from "@/lib/circe/types";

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

  const [observations, entries] = await Promise.all([
    getCircePatternsForUser(user.id, range, category),
    listCirceEntriesForUser(user.id, range, 100),
  ]);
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
