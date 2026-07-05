import { Suspense } from "react";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { ReviewClient } from "@/components/circe/ReviewClient";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  countCirceEntriesWithQuery,
  getCirceReviewFilterOptions,
  getOrCreateCirceSettings,
  listCirceEntriesWithQuery,
  parseCirceReviewQuery,
} from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Review" };

export default async function CirceReviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const user = await requireApprovedAuth();
  const params = await searchParams;
  const query = parseCirceReviewQuery(params);
  const [entries, count, filterOptions, settings] = await Promise.all([
    listCirceEntriesWithQuery(user.id, query),
    countCirceEntriesWithQuery(user.id, query),
    getCirceReviewFilterOptions(user.id),
    getOrCreateCirceSettings(user.id),
  ]);

  return (
    <CirceShell>
      <CircePageHeader title="Review" subtitle="Private memory timeline. Quiet records are allowed." />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading review…</p>}>
        <ReviewClient
          entries={entries}
          count={count}
          filterOptions={filterOptions}
          lowStim={settings.lowStimulationMode}
        />
      </Suspense>
    </CirceShell>
  );
}
