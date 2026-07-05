import { Suspense } from "react";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { PatternsClient } from "@/components/circe/PatternsClient";
import { CircePrivacyNotice } from "@/components/circe/CircePrivacyNotice";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCircePatternsForUser } from "@/lib/circe/queries";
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

  const observations = await getCircePatternsForUser(user.id, range, category);

  return (
    <CirceShell>
      <CircePageHeader title="Patterns" subtitle="This is only an observation." />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading patterns…</p>}>
        <PatternsClient observations={observations} />
      </Suspense>
      <div className="mt-6">
        <CircePrivacyNotice />
      </div>
    </CirceShell>
  );
}
