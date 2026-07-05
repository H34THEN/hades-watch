import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { MmoNav } from "@/components/mmo/MmoNav";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  FIRST_DESCENT_PACK_INTRO,
} from "@/lib/missions/first-descent-pack";
import { getMissionsByPack } from "@/lib/missions/queries";
import {
  ONBOARDING_FIRST_DESCENT_PACK,
  ONBOARDING_RECOMMENDED_FIRST_MISSION,
} from "@/lib/mmo/onboarding-steps";
import { requireAuth } from "@/lib/auth/session";
import styles from "@/components/mmo/onboarding.module.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "First Descent // Field Missions",
  description: "Your first field mission pack — safe readiness, care, privacy literacy, and repair culture.",
};

export default async function FirstDescentOnboardingPage() {
  await requireAuth();
  const missions = await getMissionsByPack(ONBOARDING_FIRST_DESCENT_PACK);
  const recommended = missions.find((m) => m.slug === ONBOARDING_RECOMMENDED_FIRST_MISSION) ?? missions[0];

  return (
    <PageShell variant="dashboard" scanlines className={styles.onboardingShell} contentClassName={styles.onboardingInner}>
      <MmoNav active="/mmo/missions" />
      <Link href="/mmo/onboarding" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← New Operative Path
      </Link>
      <h1 className={styles.heroTitle}>FIRST DESCENT // FIELD MISSIONS</h1>
      <p className={styles.heroSubtitle}>{FIRST_DESCENT_PACK_INTRO}</p>

      {recommended ? (
        <TerminalPanel title="mission.recommended" className="mb-8">
          <p className="font-mono text-xs text-muted-foreground uppercase">Recommended first mission</p>
          <h2 className="mt-2 font-mono text-lg text-primary">{recommended.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{recommended.description}</p>
          <Link href={`/mmo/missions/${recommended.slug}`} className="mt-4 inline-block">
            <CommandButton size="sm">Start {recommended.title}</CommandButton>
          </Link>
        </TerminalPanel>
      ) : null}

      <div className={styles.stepGrid}>
        {missions.map((m) => (
          <Link key={m.id} href={`/mmo/missions/${m.slug}`}>
            <TerminalPanel title={`mission.${m.slug}`}>
              <h3 className="font-mono text-sm font-semibold text-primary">{m.title}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{m.description}</p>
              <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                {m.difficulty ?? "FIELD"} · {m.estimatedTime ?? "—"}
              </p>
            </TerminalPanel>
          </Link>
        ))}
      </div>

      {missions.length === 0 ? (
        <TerminalPanel title="mission.seed_hint">
          <p className="text-sm text-muted-foreground">
            No First Descent missions found. Run{" "}
            <code className="font-mono text-xs">npm run db:seed:missions</code> to seed the pack.
          </p>
        </TerminalPanel>
      ) : null}

      <p className={styles.safetyNote}>
        First Descent missions teach real-world readiness through lawful, nonviolent, privacy-aware
        actions. Pending review submissions do not count as complete on the New Operative path.
      </p>
    </PageShell>
  );
}
