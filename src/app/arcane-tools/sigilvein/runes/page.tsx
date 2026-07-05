import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { SigilveinRuneIndex } from "@/components/arcane-tools/sigilvein/SigilveinRuneIndex";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "SIGILVEIN — Glyph Index" };

export default async function SigilveinRunesPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein" backLabel="SIGILVEIN">
        <OraclePageHeader
          title="Glyph Archive"
          subtitle="All 24 Elder Futhark runes — reflective meanings, not fixed commands."
        />
        <SigilveinRuneIndex />
      </OracleShell>
    </PageShell>
  );
}
