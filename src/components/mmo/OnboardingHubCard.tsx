import Link from "next/link";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { CommandButton } from "@/components/terminal/CommandButton";
import type { NewOperativeOnboardingProgress } from "@/lib/mmo/onboarding-progress";
import { ONBOARDING_ROUTE } from "@/lib/mmo/onboarding-steps";
import styles from "@/components/mmo/onboarding.module.css";

interface OnboardingHubCardProps {
  progress: NewOperativeOnboardingProgress | null;
  loggedIn: boolean;
}

export function OnboardingHubCard({ progress, loggedIn }: OnboardingHubCardProps) {
  if (!loggedIn) {
    return (
      <TerminalPanel title="onboarding.new_operative" className="mb-8">
        <h2 className="font-mono text-sm font-semibold tracking-wider text-primary uppercase">
          New Operative Path
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Start here if you are new. This guided route teaches Dossier, Profile World, Missions,
          Dead Drops, Daily Signals, Field Logs, and rewards.
        </p>
        <Link href={`/login?callbackUrl=${encodeURIComponent(ONBOARDING_ROUTE)}`} className="mt-4 inline-block">
          <CommandButton size="sm">Login to Start</CommandButton>
        </Link>
      </TerminalPanel>
    );
  }

  if (!progress) return null;

  const ctaLabel = progress.pathComplete
    ? "Review Completed Path"
    : progress.completedCount > 0
      ? "Continue Onboarding"
      : "Start Onboarding";

  return (
    <TerminalPanel title="onboarding.new_operative" className="mb-8">
      <h2 className="font-mono text-sm font-semibold tracking-wider text-primary uppercase">
        New Operative Path
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {progress.pathComplete
          ? "Your first signal path is complete. Choose your next loop below or revisit the guide."
          : "Start here if you are new. This guided route teaches Dossier, Profile World, Missions, Dead Drops, Daily Signals, Field Logs, and rewards."}
      </p>
      <p className={styles.progressMeta}>
        Progress: {progress.completedCount}/{progress.totalRequiredCount} · {progress.progressMessage}
      </p>
      <div className={styles.progressMeter} aria-hidden>
        <div className={styles.progressFill} style={{ width: `${progress.percentComplete}%` }} />
      </div>
      <Link href={ONBOARDING_ROUTE} className="mt-4 inline-block">
        <CommandButton size="sm">{ctaLabel}</CommandButton>
      </Link>
    </TerminalPanel>
  );
}
