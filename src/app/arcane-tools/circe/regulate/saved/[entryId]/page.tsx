import { notFound } from "next/navigation";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { HelpfulnessFollowUp } from "@/components/circe/HelpfulnessFollowUp";
import { RegulationSavedPanel } from "@/components/circe/RegulationSavedPanel";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceEntryForUser, getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "Support Recorded · CIRCE" };

export default async function RegulationSavedPage({
  params,
  searchParams,
}: {
  params: Promise<{ entryId: string }>;
  searchParams: Promise<{ sourceEntryId?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { entryId } = await params;
  const { sourceEntryId } = await searchParams;
  const [entry, settings] = await Promise.all([
    getCirceEntryForUser(user.id, entryId),
    getOrCreateCirceSettings(user.id),
  ]);

  if (!entry || entry.entryMode !== "REGULATION") notFound();

  return (
    <CirceShell backHref="/arcane-tools/circe/regulate">
      <CircePageHeader title="Regulation Saved" subtitle="Private session saved." />
      <RegulationSavedPanel
        entry={entry}
        sourceEntryId={sourceEntryId}
        lowStim={settings.lowStimulationMode}
      />
      {!entry.helpfulnessRating ? (
        <HelpfulnessFollowUp entryId={entry.id} existingRating={entry.helpfulnessRating} />
      ) : null}
    </CirceShell>
  );
}
