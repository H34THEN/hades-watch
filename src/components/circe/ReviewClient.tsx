"use client";

import type { CirceEntry } from "@/generated/prisma/client";
import type { CirceReviewFilter } from "@/lib/circe/types";
import { ReviewTabs } from "@/components/circe/ReviewTabs";

export function ReviewClient({
  active,
  entries,
}: {
  active: CirceReviewFilter;
  entries: CirceEntry[];
}) {
  return <ReviewTabs active={active} entries={entries} />;
}
