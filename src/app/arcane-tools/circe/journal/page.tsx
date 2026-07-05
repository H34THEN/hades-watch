import { Suspense } from "react";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { JournalClient } from "@/components/circe/JournalClient";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { resolveDisplaySettings } from "@/lib/circe/display-settings";
import { getOrCreateCirceSettings, listCirceEntriesForUser } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Journal" };

export default async function CirceJournalPage() {
  const user = await requireApprovedAuth();
  const [entries, settings] = await Promise.all([
    listCirceEntriesForUser(user.id, "all", 300),
    getOrCreateCirceSettings(user.id),
  ]);
  const display = resolveDisplaySettings(settings);

  return (
    <CirceShell>
      <CircePageHeader
        title="Private Chronicle // CIRCE Journal"
        subtitle="A private record of body signals, mood colors, emotional tones, reflections, and regulation sessions."
      />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading journal…</p>}>
        <JournalClient
          entries={entries}
          display={display}
          defaultMode={(settings.defaultChronicleMode as "journal") ?? "journal"}
        />
      </Suspense>
    </CirceShell>
  );
}
