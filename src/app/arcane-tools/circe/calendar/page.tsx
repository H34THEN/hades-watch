import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CalendarClient } from "@/components/circe/CalendarClient";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { buildMonthCalendar, parseMonthParam } from "@/lib/circe/calendar";
import { resolveDisplaySettings } from "@/lib/circe/display-settings";
import { getOrCreateCirceSettings, listCirceEntriesForMonth } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Mood Calendar" };

export default async function CirceCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const user = await requireApprovedAuth();
  const { month: raw } = await searchParams;
  const { year, month } = parseMonthParam(raw);

  const [entries, settings] = await Promise.all([
    listCirceEntriesForMonth(user.id, year, month),
    getOrCreateCirceSettings(user.id),
  ]);
  const display = resolveDisplaySettings(settings);
  const days = buildMonthCalendar(year, month, entries);

  return (
    <CirceShell>
      <CircePageHeader
        title="Mood Calendar // Signal Constellation"
        subtitle="A private calendar of saved signals. Empty days are not failures."
      />
      <CalendarClient year={year} month={month} days={days} display={display} />
    </CirceShell>
  );
}
