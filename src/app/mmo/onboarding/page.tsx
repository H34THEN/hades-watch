import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { MmoTextNav } from "@/components/mmo/MmoTextNav";
import { OnboardingStepCard } from "@/components/mmo/OnboardingStepCard";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  ensureNewOperativePathReward,
  getNewOperativeOnboardingProgress,
} from "@/lib/mmo/onboarding-progress";
import { ONBOARDING_NEXT_PATHS } from "@/lib/mmo/onboarding-steps";
import { getSessionUser } from "@/lib/auth/session";
import styles from "@/components/mmo/onboarding.module.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "New Operative Path // First Signal",
  description:
    "A guided route through your first Dossier check, Profile World signal, mission, Dead Drop, Daily Signal, Field Log, and reward trace.",
};

export default async function OnboardingPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <PageShell variant="dashboard" scanlines className={styles.onboardingShell} contentClassName={styles.onboardingInner}>
        <h1 className={styles.heroTitle}>NEW OPERATIVE PATH // FIRST SIGNAL</h1>
        <p className={styles.heroSubtitle}>
          A guided route through your first Dossier check, Profile World signal, mission, Dead
          Drop, Daily Signal, Field Log, and reward trace.
        </p>
        <TerminalPanel title="auth.required" className="mt-6">
          <p className="text-sm text-muted-foreground">
            Log in to begin the New Operative path. No private data is required. Rest counts. Skip
            for now anytime.
          </p>
          <Link href={`/login?callbackUrl=${encodeURIComponent("/mmo/onboarding")}`} className="mt-4 inline-block">
            <CommandButton size="sm">Login to Begin</CommandButton>
          </Link>
          <Link href="/mmo" className="ml-2 mt-4 inline-block">
            <CommandButton size="sm" variant="outline">
              Back to MMO Hub
            </CommandButton>
          </Link>
        </TerminalPanel>
      </PageShell>
    );
  }

  await ensureNewOperativePathReward(user.id);
  const progress = await getNewOperativeOnboardingProgress(user.id);
  const suggested = progress.steps.find((s) => s.slug === progress.suggestedNextSlug);

  return (
    <PageShell variant="dashboard" scanlines className={styles.onboardingShell} contentClassName={styles.onboardingInner}>
      <MmoTextNav active="/mmo/onboarding" />
      <p className={styles.welcomeLine}>Welcome to the Underwatch</p>
      <h1 className={styles.heroTitle}>NEW OPERATIVE PATH // FIRST SIGNAL</h1>
      <p className={styles.heroSubtitle}>
        This route teaches the first playable loop: review your Dossier, light your Profile World,
        complete a mission, mark a Dead Drop, answer a Daily Signal, read your Field Log, and
        choose your next signal.
      </p>

      <div className={`${styles.progressPanel} mb-8`}>
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
          Path progress
        </p>
        <div className={styles.progressMeter} role="progressbar" aria-valuenow={progress.percentComplete} aria-valuemin={0} aria-valuemax={100}>
          <div className={styles.progressFill} style={{ width: `${progress.percentComplete}%` }} />
        </div>
        <p className={styles.progressMeta}>
          {progress.completedCount}/{progress.totalRequiredCount} steps · {progress.progressMessage}
        </p>
      </div>

      <div className={styles.layout}>
        <div>
          {suggested && !progress.pathComplete ? (
            <div className={`${styles.suggestedPanel} mb-6`}>
              <p className="font-mono text-[10px] tracking-widest text-primary uppercase">
                Suggested next step
              </p>
              <p className="mt-1 font-mono text-sm">{suggested.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{suggested.description}</p>
              <Link href={suggested.route} className="mt-3 inline-block">
                <CommandButton size="sm">{suggested.ctaLabel}</CommandButton>
              </Link>
            </div>
          ) : null}

          {progress.pathComplete ? (
            <TerminalPanel title="onboarding.complete" className="mb-6">
              <p className="font-mono text-sm text-primary">New Operative path complete.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Your first traces are in the Dead Index. Choose where to send your next signal — no
                rush, no shame.
              </p>
              {progress.onboardingRewardGranted ? (
                <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                  New Operative rewards unlocked (badge, title, relic fragment, signal pin).
                </p>
              ) : null}
            </TerminalPanel>
          ) : null}

          <div className={styles.stepGrid}>
            {progress.steps
              .filter((s) => s.slug !== "choose-path")
              .map((step) => (
                <OnboardingStepCard
                  key={step.slug}
                  step={step}
                  highlighted={step.slug === progress.suggestedNextSlug}
                />
              ))}
          </div>

          <section className="mt-10">
            <h2 className="mb-4 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              Choose your next signal
            </h2>
            <div className={styles.nextPathGrid}>
              {ONBOARDING_NEXT_PATHS.map((path) => (
                <Link key={path.route} href={path.route} className={styles.nextPathCard}>
                  <p className={styles.nextPathTitle}>{path.title}</p>
                  <p className={styles.nextPathCopy}>{path.copy}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className={styles.sidePanel}>
          <TerminalPanel title="onboarding.first_traces">
            <p className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              Your first traces
            </p>
            {progress.latestFieldLogSummary ? (
              <p className={`${styles.tracePreview} mt-3`}>
                Latest Field Log: {progress.latestFieldLogSummary.slice(0, 160)}
                {progress.latestFieldLogSummary.length > 160 ? "…" : ""}
              </p>
            ) : (
              <p className={`${styles.tracePreview} mt-3`}>No Field Log entries yet.</p>
            )}
            {progress.latestRewardTitle ? (
              <p className={`${styles.tracePreview} mt-2`}>
                Latest reward: {progress.latestRewardTitle}
              </p>
            ) : (
              <p className={`${styles.tracePreview} mt-2`}>No granted rewards yet.</p>
            )}
            <Link href="/mmo/field-log" className="mt-3 inline-block font-mono text-xs text-primary hover:underline">
              Open Field Log →
            </Link>
          </TerminalPanel>

          <TerminalPanel title="onboarding.safety">
            <p className={styles.safetyNote}>
              Private by default. No real name, location, emergency contacts, or health information
              required. Dead Drops never ask for proof of private items. Emergency Contact Card
              prompts must stay offline — do not upload private contact details. Rest counts. Skip
              for now anytime.
            </p>
          </TerminalPanel>
        </aside>
      </div>
    </PageShell>
  );
}
