import Link from "next/link";
import { OracleShell, OraclePageHeader } from "@/components/arcane-tools/OracleShell";
import { AP_MOTTO, AP_SAFETY_COPY } from "@/lib/arcane-tools/auxiliary-panzer/types";
import styles from "@/components/arcane-tools/oracle.module.css";

export function AuxiliaryPanzerShell({
  children,
  lowStim = false,
}: {
  children: React.ReactNode;
  lowStim?: boolean;
}) {
  return (
    <OracleShell backHref="/arcane-tools/auxiliary-panzer" backLabel="AUXILIARY PANZER">
      <div className={lowStim ? styles.lowStim : undefined}>{children}</div>
    </OracleShell>
  );
}

export function AuxiliaryPanzerPageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return <OraclePageHeader title={title} subtitle={subtitle} motto={AP_MOTTO} />;
}

export function AuxiliaryPanzerSafetyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={`${styles.safetyNotice} ${compact ? styles.safetyCompact : ""}`}>
      <p>{AP_SAFETY_COPY}</p>
      <p className="mt-2 italic">{AP_MOTTO}</p>
      {!compact ? (
        <p className="mt-2 text-xs">
          Custom entries are saved to your dossier. Only add content you have permission to use.
        </p>
      ) : null}
    </aside>
  );
}

export function AuxiliaryPanzerStat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <article className={`${styles.panel} rounded-sm p-4`}>
      <p className={styles.sectionLabel}>{label}</p>
      <p className="font-mono text-2xl text-primary">{value}</p>
    </article>
  );
}

export function AuxiliaryPanzerLinkChip({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={styles.chip}>
      {children}
    </Link>
  );
}
