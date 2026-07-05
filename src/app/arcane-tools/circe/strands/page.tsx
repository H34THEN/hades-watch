import { Suspense } from "react";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { StrandsPageClient } from "@/components/circe/StrandsPageClient";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceColorStrands, getOrCreateCirceSettings } from "@/lib/circe/queries";
import type { CirceReviewFilter } from "@/lib/circe/types";

export const metadata = { title: "CIRCE Color Strands" };

export default async function CirceStrandsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { range: raw } = await searchParams;
  const range = (["today", "yesterday", "week", "month", "all"].includes(raw ?? "")
    ? raw
    : "week") as CirceReviewFilter;

  const [strands, settings] = await Promise.all([
    getCirceColorStrands(user.id, range),
    getOrCreateCirceSettings(user.id),
  ]);

  return (
    <CirceShell>
      <CircePageHeader
        title="Color Strands // Emotional Telemetry"
        subtitle="A chronological thread of your saved mood colors. Only you decide what they mean."
      />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading strands…</p>}>
        <StrandsPageClient
          entries={strands.entries}
          summary={strands.summary}
          range={range}
          lowStim={settings.lowStimulationMode}
        />
      </Suspense>
    </CirceShell>
  );
}
