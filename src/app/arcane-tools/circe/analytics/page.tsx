import { CirceAnalyticsDashboard } from "@/components/circe/CirceAnalyticsDashboard";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceAnalyticsSnapshot, getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Analytics" };

export default async function CirceAnalyticsPage() {
  const user = await requireApprovedAuth();
  const [analytics, settings] = await Promise.all([
    getCirceAnalyticsSnapshot(user.id),
    getOrCreateCirceSettings(user.id),
  ]);

  return (
    <CirceShell>
      <CircePageHeader
        title="CIRCE Analytics // Private Signal Console"
        subtitle="Body, tone, color, and regulation patterns. This is only an observation."
      />
      <CirceAnalyticsDashboard analytics={analytics} lowStim={settings.lowStimulationMode} />
    </CirceShell>
  );
}
