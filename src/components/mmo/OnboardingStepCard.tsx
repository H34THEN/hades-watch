"use client";

import Link from "next/link";
import { useTransition } from "react";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { CommandButton } from "@/components/terminal/CommandButton";
import {
  markDossierReviewedAction,
  markFieldLogViewedAction,
  markProfileWorldVisitedAction,
  skipProfileWorldOnboardingAction,
} from "@/lib/actions/onboarding";
import type { OnboardingStepProgress } from "@/lib/mmo/onboarding-progress";
import styles from "@/components/mmo/onboarding.module.css";

function statusLabel(status: OnboardingStepProgress["status"]): string {
  switch (status) {
    case "complete":
      return "Complete";
    case "pending":
      return "Pending";
    case "needs_attention":
      return "Needs attention";
    case "optional":
      return "Optional";
    default:
      return "Available";
  }
}

function statusClass(status: OnboardingStepProgress["status"]): string {
  switch (status) {
    case "complete":
      return styles.statusComplete;
    case "pending":
      return styles.statusPending;
    case "optional":
      return styles.statusOptional;
    default:
      return styles.statusAvailable;
  }
}

interface OnboardingStepCardProps {
  step: OnboardingStepProgress;
  highlighted?: boolean;
}

export function OnboardingStepCard({ step, highlighted }: OnboardingStepCardProps) {
  const [pending, startTransition] = useTransition();

  function runMark(action: () => Promise<{ success: boolean; error?: string }>) {
    startTransition(async () => {
      await action();
    });
  }

  const showMarkReviewed =
    step.status !== "complete" &&
    (step.slug === "review-dossier" || step.slug === "field-log");

  const showMarkVisited = step.status !== "complete" && step.slug === "profile-world";

  return (
    <TerminalPanel
      title={`onboarding.${step.slug}`}
      className={`${styles.stepCard} ${highlighted ? styles.highlightComplete : ""} ${step.status === "complete" ? styles.highlightComplete : ""}`}
    >
      <div className={styles.stepHeader}>
        <h2 className={styles.stepTitle}>{step.title}</h2>
        <span className={`${styles.statusChip} ${statusClass(step.status)}`}>
          {statusLabel(step.status)}
        </span>
      </div>
      <p className={styles.loreCopy}>{step.loreCopy}</p>
      <p className={styles.description}>{step.description}</p>
      {step.sourceStatus ? (
        <p className={styles.metaRow}>Source: {step.sourceStatus}</p>
      ) : null}
      {step.rewardPreview ? (
        <p className={styles.metaRow}>Reward preview: {step.rewardPreview}</p>
      ) : null}
      {step.safetyNote ? <p className={styles.safetyNote}>{step.safetyNote}</p> : null}
      <div className={styles.actionRow}>
        {step.status !== "complete" && step.slug !== "choose-path" ? (
          <Link href={step.route}>
            <CommandButton size="sm" disabled={pending}>
              {step.ctaLabel}
            </CommandButton>
          </Link>
        ) : step.slug === "choose-path" ? (
          <Link href={step.route}>
            <CommandButton size="sm" variant="outline">
              {step.ctaLabel}
            </CommandButton>
          </Link>
        ) : (
          <span className={`${styles.statusChip} ${styles.statusComplete}`}>Signal recorded</span>
        )}
        {step.secondaryRoute ? (
          <Link href={step.secondaryRoute}>
            <CommandButton size="sm" variant="outline">
              {step.secondaryLabel ?? "Secondary"}
            </CommandButton>
          </Link>
        ) : null}
        {showMarkReviewed && step.slug === "review-dossier" ? (
          <CommandButton
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => runMark(markDossierReviewedAction)}
          >
            Mark reviewed
          </CommandButton>
        ) : null}
        {showMarkReviewed && step.slug === "field-log" ? (
          <CommandButton
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => runMark(markFieldLogViewedAction)}
          >
            Mark reviewed
          </CommandButton>
        ) : null}
        {showMarkVisited ? (
          <>
            <CommandButton
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => runMark(markProfileWorldVisitedAction)}
            >
              Mark visited
            </CommandButton>
            <CommandButton
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => runMark(skipProfileWorldOnboardingAction)}
            >
              Skip for now
            </CommandButton>
          </>
        ) : null}
      </div>
    </TerminalPanel>
  );
}
