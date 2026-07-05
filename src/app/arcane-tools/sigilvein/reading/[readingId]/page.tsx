import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { DeleteSigilveinReadingButton } from "@/components/arcane-tools/sigilvein/DeleteSigilveinReadingButton";
import { SigilveinReadingNotesForm } from "@/components/arcane-tools/sigilvein/SigilveinReadingNotesForm";
import { SigilveinReadingResult } from "@/components/arcane-tools/sigilvein/SigilveinReadingResult";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getSigilveinReadingForUser, sigilveinReadingToPayload } from "@/lib/arcane-tools/sigilvein/queries";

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

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein/ledger" backLabel="Signal Ledger">
        <OraclePageHeader title="Saved Signal" subtitle="Private record — only you can view this." />
        <SigilveinReadingResult
          reading={reading}
          journalNotes={row.journalNotes}
          displayMode={reading.displayMode}
          isAuthenticated
        />
        <div className="mt-6 space-y-4">
          <SigilveinReadingNotesForm readingId={row.id} initialNotes={row.journalNotes} />
          <DeleteSigilveinReadingButton readingId={row.id} />
        </div>
        <p className="mt-4 text-sm">
          <Link href="/arcane-tools/sigilvein/read" className="text-primary hover:underline">
            New cast
          </Link>
        </p>
      </OracleShell>
    </PageShell>
  );
}
