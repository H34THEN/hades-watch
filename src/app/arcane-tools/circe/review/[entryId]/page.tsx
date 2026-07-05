import { notFound } from "next/navigation";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { DeleteEntryButton } from "@/components/circe/DeleteEntryButton";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceEntryForUser } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Entry" };

export default async function CirceReviewEntryPage({
  params,
}: {
  params: Promise<{ entryId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { entryId } = await params;
  const entry = await getCirceEntryForUser(user.id, entryId);
  if (!entry) notFound();

  return (
    <CirceShell backHref="/arcane-tools/circe/review">
      <CircePageHeader title="Entry Detail" subtitle="Private record — only you can see this." />
      <CirceHudPanel accent>
        <dl className="grid gap-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Saved</dt>
            <dd>{new Date(entry.createdAt).toLocaleString()}</dd>
          </div>
          {entry.bodyArea ? (
            <div>
              <dt className="text-muted-foreground">Body area</dt>
              <dd>{entry.bodyArea}</dd>
            </div>
          ) : null}
          {entry.bodySensation ? (
            <div>
              <dt className="text-muted-foreground">Sensation</dt>
              <dd>{entry.bodySensation}</dd>
            </div>
          ) : null}
          {entry.intensity != null ? (
            <div>
              <dt className="text-muted-foreground">Intensity</dt>
              <dd>{entry.intensity}</dd>
            </div>
          ) : null}
          {entry.emotionalTone ? (
            <div>
              <dt className="text-muted-foreground">Emotional tone</dt>
              <dd>{entry.emotionalTone}</dd>
            </div>
          ) : null}
          {entry.colorHex ? (
            <div>
              <dt className="text-muted-foreground">Color</dt>
              <dd className="flex items-center gap-2">
                <span
                  className="inline-block h-5 w-5 rounded-full border"
                  style={{ background: entry.colorHex }}
                />
                {entry.colorHex} · {entry.colorTemperature} · {entry.colorBrightnessLabel}
              </dd>
            </div>
          ) : null}
          {entry.note ? (
            <div>
              <dt className="text-muted-foreground">Note</dt>
              <dd>{entry.note}</dd>
            </div>
          ) : null}
          {entry.reflection ? (
            <div>
              <dt className="text-muted-foreground">Reflection</dt>
              <dd>{entry.reflection}</dd>
            </div>
          ) : null}
          {entry.entryMode === "REGULATION" ? (
            <div>
              <dt className="text-muted-foreground">Regulation</dt>
              <dd>{entry.regulationType}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">Privacy</dt>
            <dd>{entry.privateLocked ? "Private" : "Private"}</dd>
          </div>
        </dl>
      </CirceHudPanel>
      <div className="mt-6">
        <DeleteEntryButton entryId={entry.id} />
      </div>
    </CirceShell>
  );
}
