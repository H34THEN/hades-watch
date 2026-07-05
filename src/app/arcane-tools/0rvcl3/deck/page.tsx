import { PageShell } from "@/components/layout/PageShell";
import { OracleDeckBrowser } from "@/components/arcane-tools/OracleDeckBrowser";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { OracleSafetyNotice } from "@/components/arcane-tools/OracleSafetyNotice";
import { requireApprovedAuth } from "@/lib/auth/session";
import { ORVCL3_CARDS } from "@/lib/arcane-tools/0rvcl3-deck";

export const metadata = { title: "0RVCL3 Deck" };

export default async function Orvcl3DeckPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell>
        <OraclePageHeader title="Deck Browser" subtitle="Full 78-card 0RVCL3 deck." />
        <OracleSafetyNotice compact />
        <OracleDeckBrowser cards={ORVCL3_CARDS} />
      </OracleShell>
    </PageShell>
  );
}
