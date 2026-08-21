import Link from "next/link";
import styles from "@/components/xenobiology/xenobiology.module.css";

export function XenobiologyShell({
  children,
  backHref,
  backLabel,
  secondaryHref,
  secondaryLabel,
}: {
  children: React.ReactNode;
  backHref: string;
  backLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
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
