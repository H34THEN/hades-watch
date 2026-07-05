import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { SigilveinReadingFlow } from "@/components/arcane-tools/sigilvein/SigilveinReadingFlow";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "SIGILVEIN — Cast" };

export default async function SigilveinReadPage() {
  const user = await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein" backLabel="SIGILVEIN">
        <OraclePageHeader
          title="Cast Glyphs"
          subtitle="Choose a pattern, open the vein, and return the signal."
        />
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading vein…</p>}>
          <SigilveinReadingFlow isAuthenticated={Boolean(user)} userId={user.id} />
        </Suspense>
      </OracleShell>
    </PageShell>
  );
}
