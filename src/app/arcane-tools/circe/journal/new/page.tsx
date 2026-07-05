import { Suspense } from "react";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { QuickNoteForm } from "@/components/circe/QuickNoteForm";
import { CirceShell } from "@/components/circe/CirceShell";

export const metadata = { title: "CIRCE Quick Note" };

export default async function QuickNotePage() {
  return (
    <CirceShell backHref="/arcane-tools/circe/journal">
      <CircePageHeader title="Quick Note" subtitle="A quiet note is allowed." />
      <CirceHudPanel accent>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <QuickNoteForm />
        </Suspense>
      </CirceHudPanel>
    </CirceShell>
  );
}
