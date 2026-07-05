import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { OracleReadingFlow } from "@/components/arcane-tools/OracleReadingFlow";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "0RVCL3 Reading" };

export default async function Orvcl3ReadPage() {
  const user = await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/0rvcl3">
        <OraclePageHeader
          title="Start Reading"
          subtitle="Choose a spread, shuffle the deck, and return the signal."
        />
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading reader…</p>}>
          <OracleReadingFlow isAuthenticated={Boolean(user)} />
        </Suspense>
      </OracleShell>
    </PageShell>
  );
}
