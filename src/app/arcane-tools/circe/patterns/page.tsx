import { CirceEmptyState, CircePrivacyNotice } from "@/components/circe/CircePrivacyNotice";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { PatternObservationCard } from "@/components/circe/PatternBodyMap";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCircePatternsForUser } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Patterns" };

export default async function CircePatternsPage() {
  const user = await requireApprovedAuth();
  const observations = await getCircePatternsForUser(user.id);

  return (
    <CirceShell>
      <CircePageHeader title="Patterns" subtitle="This is only an observation." />
      {observations.length === 0 ? (
        <CirceEmptyState
          title="No patterns yet"
          body="Save a few private entries when you are ready. No need to decide what it means yet."
        />
      ) : (
        <div className="grid gap-3">
          {observations.map((o) => (
            <PatternObservationCard key={o.id} observation={o} />
          ))}
        </div>
      )}
      <div className="mt-6">
        <CircePrivacyNotice />
      </div>
    </CirceShell>
  );
}
