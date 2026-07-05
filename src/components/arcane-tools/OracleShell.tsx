import Link from "next/link";
import styles from "@/components/arcane-tools/oracle.module.css";

export function OracleShell({
  children,
  backHref = "/arcane-tools/0rvcl3",
  backLabel = "0RVCL3 Home",
}: {
  children: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className={styles.shell}>
      <p className={styles.backRow}>
        <Link href="/arcane-tools">Arcane Tools</Link>
        {" · "}
        <Link href={backHref}>{backLabel}</Link>
      </p>
      {children}
    </div>
  );
}

export function OraclePageHeader({
  title,
  subtitle,
  motto,
}: {
  title: string;
  subtitle?: string;
  motto?: string;
}) {
  return (
    <header className="mb-6">
      <h1 className={styles.headerTitle}>{title}</h1>
      {subtitle ? <p className={styles.headerSubtitle}>{subtitle}</p> : null}
      {motto ? <p className={styles.motto}>{motto}</p> : null}
    </header>
  );
}
