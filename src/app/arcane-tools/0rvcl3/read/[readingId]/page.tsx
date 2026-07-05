import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { OracleReadingResult } from "@/components/arcane-tools/OracleReadingResult";
import { DeleteOracleReadingButton } from "@/components/arcane-tools/DeleteOracleReadingButton";
import { OracleReadingNotesForm } from "@/components/arcane-tools/OracleReadingNotesForm";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOracleReadingForUser, oracleReadingToPayload } from "@/lib/arcane-tools/0rvcl3-queries";

export const metadata = { title: "0RVCL3 Saved Reading" };

export default async function Orvcl3SavedReadingPage({
  params,
}: {
  params: Promise<{ readingId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { readingId } = await params;
  const row = await getOracleReadingForUser(user.id, readingId);
  if (!row) notFound();

  const reading = oracleReadingToPayload(row);

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/0rvcl3/history" backLabel="Saved Readings">
        <OraclePageHeader title="Saved Reading" subtitle="Private record — only you can view this." />
        <OracleReadingResult
          reading={reading}
          renderMode={reading.renderMode}
          isAuthenticated
        />
        <div className="mt-6 space-y-4">
          <OracleReadingNotesForm readingId={row.id} initialNotes={row.notes} />
          <DeleteOracleReadingButton readingId={row.id} />
        </div>
        <p className="mt-4 text-sm">
          <Link href="/arcane-tools/0rvcl3/read" className="text-primary hover:underline">
            New reading
          </Link>
        </p>
      </OracleShell>
    </PageShell>
  );
}
