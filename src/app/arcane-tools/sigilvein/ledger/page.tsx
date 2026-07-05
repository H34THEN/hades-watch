import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { SigilveinLedgerClient } from "@/components/arcane-tools/sigilvein/SigilveinLedgerClient";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listSigilveinReadingsForUser, sigilveinReadingToLedger } from "@/lib/arcane-tools/sigilvein/queries";

export const metadata = { title: "SIGILVEIN — Signal Ledger" };

export default async function SigilveinLedgerPage() {
  const user = await requireApprovedAuth();
  const rows = await listSigilveinReadingsForUser(user.id);
  const readings = rows.map(sigilveinReadingToLedger);

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein" backLabel="SIGILVEIN">
        <OraclePageHeader
          title="Signal Ledger"
          subtitle="Private saved casts — only you can view these records."
        />
        {readings.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No saved signals yet.{" "}
            <Link href="/arcane-tools/sigilvein/read" className="text-primary hover:underline">
              Open the vein
            </Link>{" "}
            or{" "}
            <Link href="/arcane-tools/sigilvein/daily" className="text-primary hover:underline">
              pull today&apos;s Daily Glyph
            </Link>
          </p>
        ) : (
          <SigilveinLedgerClient readings={readings} />
        )}
      </OracleShell>
    </PageShell>
  );
}
