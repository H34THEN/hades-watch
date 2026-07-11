"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AsclepianBodyMap } from "@/components/arcane-tools/asclepian-atlas/AsclepianBodyMap";
import { AsclepianMarkerList } from "@/components/arcane-tools/asclepian-atlas/AsclepianMarkerList";
import { AsclepianSafetyNotice } from "@/components/arcane-tools/asclepian-atlas/AsclepianSafetyNotice";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import {
  createCirceEchoDraftFromAsclepianEntryAction,
  deleteAsclepianAtlasEntryAction,
  exportAsclepianAtlasEntryMarkdownAction,
  toggleAsclepianReviewFlagAction,
} from "@/lib/actions/asclepian-atlas";
import { checkInTypeLabel } from "@/lib/arcane-tools/asclepian-atlas/check-in-types";
import { ATLAS_SAFETY_COPY } from "@/lib/arcane-tools/asclepian-atlas/safety";
import type { AsclepianAtlasSettings, AsclepianMarker } from "@/lib/arcane-tools/asclepian-atlas/types";
import type { AsclepianBodyOrientation } from "@/lib/arcane-tools/asclepian-atlas/types";

type EntryDetail = {
  id: string;
  title: string | null;
  checkInType: string;
  overallNotes: string | null;
  markedForReview: boolean;
  createdAt: Date;
  contextTags: string[];
  markers: AsclepianMarker[];
  globalRatings: Record<string, number | undefined>;
};

export function AsclepianEntryDetailClient({
  entry,
  settings,
}: {
  entry: EntryDetail;
  settings: AsclepianAtlasSettings;
}) {
  const router = useRouter();
  const [orientation, setOrientation] = useState<AsclepianBodyOrientation>("front");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.error ?? "Action failed.");
    });
  }

  return (
    <div>
      <header className={styles.header}>
        <p className="font-mono text-xs text-muted-foreground">{entry.createdAt.toLocaleString()}</p>
        <h1 className={styles.title}>{entry.title ?? checkInTypeLabel(entry.checkInType)}</h1>
        <p className={styles.subtitle}>{checkInTypeLabel(entry.checkInType)}</p>
        {entry.markedForReview ? <span className={styles.reviewBadge}>Marked for review</span> : null}
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        <CommandButton
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() =>
            run(async () => {
              const r = await exportAsclepianAtlasEntryMarkdownAction(entry.id);
              if (r.ok && r.data) {
                await navigator.clipboard.writeText(r.data.markdown);
                setMessage("Markdown copied to clipboard.");
              }
              return r;
            })
          }
        >
          Export Markdown
        </CommandButton>
        <CommandButton
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() =>
            run(() =>
              toggleAsclepianReviewFlagAction(entry.id, !entry.markedForReview),
            )
          }
        >
          {entry.markedForReview ? "Unmark review" : "Mark for review"}
        </CommandButton>
        <Link href={`/arcane-tools/asclepian-atlas/new?duplicate=${entry.id}`}>
          <CommandButton size="sm" variant="outline">
            Duplicate as new
          </CommandButton>
        </Link>
        {settings.circeEchoEnabled ? (
          <CommandButton
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={() =>
              run(async () => {
                const r = await createCirceEchoDraftFromAsclepianEntryAction(entry.id);
                if (r.ok && r.data) {
                  sessionStorage.setItem(r.data.draftKey, entry.overallNotes ?? "");
                  router.push(r.data.redirectPath);
                }
                return r;
              })
            }
          >
            Echo to CIRCE Draft
          </CommandButton>
        ) : null}
        <CommandButton
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => {
            if (!confirm("Delete this private entry?")) return;
            run(async () => {
              const r = await deleteAsclepianAtlasEntryAction(entry.id);
              if (r.ok) router.push("/arcane-tools/asclepian-atlas/history");
              return r;
            });
          }}
        >
          Delete
        </CommandButton>
      </div>

      {settings.circeEchoEnabled ? (
        <p className="mb-4 text-xs text-muted-foreground">{ATLAS_SAFETY_COPY.circeEcho}</p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <AsclepianBodyMap
          orientation={orientation}
          onOrientationChange={setOrientation}
          markers={entry.markers}
          onMapClick={() => {}}
          readOnly
          highContrast={settings.highContrast}
          markerShapeMode={settings.markerShapeMode}
        />
        <div>
          <AsclepianMarkerList markers={entry.markers} />
          {entry.contextTags.length ? (
            <p className="mt-4 text-sm">
              <span className={styles.formLabel}>Context tags</span>
              <br />
              {entry.contextTags.join(", ")}
            </p>
          ) : null}
          {entry.overallNotes ? (
            <div className={`${styles.panel} mt-4`}>
              <p className={styles.formLabel}>Overall notes</p>
              <p className="mt-2 whitespace-pre-wrap text-sm">{entry.overallNotes}</p>
            </div>
          ) : null}
        </div>
      </div>

      <AsclepianSafetyNotice compact />

      {message ? <SystemAlert title="Done" message={message} variant="success" className="mt-4" /> : null}
      {error ? <SystemAlert title="Error" message={error} variant="error" className="mt-4" /> : null}
    </div>
  );
}
