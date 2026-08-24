import Link from "next/link";
import { XenobiologyWorkshopNav } from "@/components/xenobiology/XenobiologyWorkshopNav";
import styles from "@/components/xenobiology/xenobiology.module.css";

export function XenobiologyShell({
  children,
  backHref,
  backLabel,
  secondaryHref,
  secondaryLabel,
  currentPath,
  showWorkshopNav = true,
}: {
  children: React.ReactNode;
  backHref: string;
  backLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  currentPath?: string;
  showWorkshopNav?: boolean;
}) {
  return (
    <div className={styles.shell}>
      <p className={styles.backRow}>
        <Link href={backHref}>{backLabel}</Link>
        {secondaryHref && secondaryLabel ? (
          <>
            {" · "}
            <Link href={secondaryHref}>{secondaryLabel}</Link>
          </>
        ) : null}
      </p>
      {showWorkshopNav ? <XenobiologyWorkshopNav currentPath={currentPath} /> : null}
      {children}
    </div>
  );
}

export function XenobiologyHeader({
  eyebrow,
  title,
  subtitle,
  intro,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  intro?: string;
}) {
  return (
    <header className="mb-8">
      {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
      <h1 className={styles.headerTitle}>{title}</h1>
      {subtitle ? <p className={styles.headerSubtitle}>{subtitle}</p> : null}
      {intro ? <p className={styles.intro}>{intro}</p> : null}
    </header>
  );
}

export function XenobiologyWorkflowStrip({
  steps,
  current,
}: {
  steps: string[];
  current: string;
}) {
  return (
    <ol className={styles.workflowStrip} aria-label="Workshop workflow">
      {steps.map((step, index) => {
        const isCurrent = step === current;
        return (
          <li key={step} className="inline-flex items-center gap-2">
            {index > 0 ? <span className={styles.workflowStepSep} aria-hidden="true">→</span> : null}
            <span className={isCurrent ? styles.workflowStepCurrent : styles.workflowStep}>
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
