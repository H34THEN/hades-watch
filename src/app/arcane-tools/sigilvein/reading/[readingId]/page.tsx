import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { DeleteSigilveinReadingButton } from "@/components/arcane-tools/sigilvein/DeleteSigilveinReadingButton";
import { SigilveinReadingDetailClient } from "@/components/arcane-tools/sigilvein/SigilveinReadingDetailClient";
import { SigilveinReadingNotesForm } from "@/components/arcane-tools/sigilvein/SigilveinReadingNotesForm";
import { SigilveinTagsEditor } from "@/components/arcane-tools/sigilvein/SigilveinTagsEditor";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  getSigilveinReadingForUser,
  sigilveinReadingToPayload,
} from "@/lib/arcane-tools/sigilvein/queries";
import { parseSigilveinTags } from "@/lib/arcane-tools/sigilvein/tags";

export const metadata = { title: "SIGILVEIN — Saved Reading" };

export default async function SigilveinSavedReadingPage({
  params,
}: {
  params: Promise<{ readingId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { readingId } = await params;
  const row = await getSigilveinReadingForUser(user.id, readingId);
  if (!row) notFound();

  const reading = sigilveinReadingToPayload(row);
  const tags = parseSigilveinTags(row.tags);

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein/ledger" backLabel="Signal Ledger">
        <OraclePageHeader title="Saved Signal" subtitle="Private record — only you can view this." />
        <SigilveinReadingDetailClient
          reading={reading}
          readingId={row.id}
          journalNotes={row.journalNotes}
          tags={tags}
        />
        <div className="mt-6 space-y-4">
          <SigilveinReadingNotesForm readingId={row.id} initialNotes={row.journalNotes} />
          <SigilveinTagsEditor readingId={row.id} initialTags={tags} />
          <DeleteSigilveinReadingButton readingId={row.id} />
        </div>
        <p className="mt-4 text-sm">
          <Link href="/arcane-tools/sigilvein/read" className="text-primary hover:underline">
            New cast
          </Link>
          {" · "}
          <Link href="/arcane-tools/sigilvein/daily" className="text-primary hover:underline">
            Daily Glyph
          </Link>
        </p>
      </OracleShell>
    </PageShell>
  );
}
