import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { ReviewClient } from "@/components/circe/ReviewClient";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listCirceEntriesForUser } from "@/lib/circe/queries";
import type { CirceReviewFilter } from "@/lib/circe/types";

export const metadata = { title: "CIRCE Review" };

const VALID: CirceReviewFilter[] = ["today", "yesterday", "week", "month", "all"];

export default async function CirceReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { filter: raw } = await searchParams;
  const filter = raw && VALID.includes(raw as CirceReviewFilter) ? (raw as CirceReviewFilter) : "all";
  const entries = await listCirceEntriesForUser(user.id, filter);

  return (
    <CirceShell>
      <CircePageHeader title="Review" subtitle="Private memory timeline. Quiet records are allowed." />
      <ReviewClient active={filter} entries={entries} />
    </CirceShell>
  );
}
