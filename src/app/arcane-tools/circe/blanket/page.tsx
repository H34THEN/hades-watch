import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { BlanketClient } from "@/components/circe/BlanketClient";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { resolveDisplaySettings } from "@/lib/circe/display-settings";
import { getOrCreateCirceSettings, listCirceEntriesForUser } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Mood Blanket" };

export default async function CirceBlanketPage() {
  const user = await requireApprovedAuth();
  const [entries, settings] = await Promise.all([
    listCirceEntriesForUser(user.id, "month", 300),
    getOrCreateCirceSettings(user.id),
  ]);
  const display = resolveDisplaySettings(settings);

  return (
    <CirceShell>
      <CircePageHeader
        title="Mood Blanket // Color Grid"
        subtitle="Only you decide what these colors mean."
      />
      <BlanketClient entries={entries} display={display} />
    </CirceShell>
  );
}
