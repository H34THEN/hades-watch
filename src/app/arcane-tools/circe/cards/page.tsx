import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CardsClient } from "@/components/circe/CardsClient";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { resolveDisplaySettings } from "@/lib/circe/display-settings";
import { getCirceReviewFilterOptions, getOrCreateCirceSettings, listCirceEntriesForUser } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Signal Cards" };

export default async function CirceCardsPage() {
  const user = await requireApprovedAuth();
  const [entries, filterOptions, settings] = await Promise.all([
    listCirceEntriesForUser(user.id, "all", 200),
    getCirceReviewFilterOptions(user.id),
    getOrCreateCirceSettings(user.id),
  ]);
  const display = resolveDisplaySettings(settings);

  return (
    <CirceShell>
      <CircePageHeader
        title="Signal Cards // Private Entry Deck"
        subtitle="Your saved entries as private CIRCE signal cards. Nothing here is public."
      />
      <CardsClient
        entries={entries}
        display={display}
        filterOptions={{
          emotionL1Families: filterOptions.emotionL1Families,
          bodyAreas: filterOptions.bodyAreas,
          colorFamilies: filterOptions.colorFamilies,
        }}
      />
    </CirceShell>
  );
}
