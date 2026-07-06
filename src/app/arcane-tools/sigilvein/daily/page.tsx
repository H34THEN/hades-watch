import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { SigilveinDailyGlyphPanel } from "@/components/arcane-tools/sigilvein/SigilveinDailyGlyphPanel";
import { SigilveinDailyGlyphSettings } from "@/components/arcane-tools/sigilvein/SigilveinDailyGlyphSettings";
import { getSessionUser } from "@/lib/auth/session";
import { findTodayDailySavedReading } from "@/lib/arcane-tools/sigilvein/queries";
import { localDateKey } from "@/lib/arcane-tools/sigilvein/reading";

export const metadata = {
  title: "SIGILVEIN — Daily Glyph",
  description: "A seeded daily signal for reflection, not fate.",
};

export default async function SigilveinDailyPage() {
  const user = await getSessionUser();
  const localDate = localDateKey();
  const saved = user?.id ? await findTodayDailySavedReading(user.id, localDate) : null;

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein" backLabel="SIGILVEIN">
        <OraclePageHeader
          title="Daily Glyph"
          subtitle="A seeded daily signal for reflection, not fate."
        />
        <SigilveinDailyGlyphPanel
          userId={user?.id}
          isAuthenticated={Boolean(user?.id)}
          savedReadingId={saved?.id}
        />
        <SigilveinDailyGlyphSettings />
      </OracleShell>
    </PageShell>
  );
}
