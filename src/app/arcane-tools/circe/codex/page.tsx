import { Suspense } from "react";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CodexClient } from "@/components/circe/CodexClient";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { resolveDisplaySettings } from "@/lib/circe/display-settings";
import { getCirceCodexForUser, getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Emotion Codex" };

export default async function CirceCodexPage({
  searchParams,
}: {
  searchParams: Promise<{ l1?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { l1 } = await searchParams;
  const [codex, settings] = await Promise.all([
    getCirceCodexForUser(user.id, { l1 }),
    getOrCreateCirceSettings(user.id),
  ]);
  const display = resolveDisplaySettings(settings);

  return (
    <CirceShell>
      <CircePageHeader
        title="Emotion Codex // Signal Glossary"
        subtitle="A private glossary of emotional tones, body-led signals, and CIRCE language. This is not a diagnosis tool."
      />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading codex…</p>}>
        <CodexClient entries={codex.entries} l1Families={codex.l1Families} display={display} initialL1={l1} />
      </Suspense>
      <p className="mt-6 text-xs text-muted-foreground">Only you decide what it means.</p>
    </CirceShell>
  );
}
