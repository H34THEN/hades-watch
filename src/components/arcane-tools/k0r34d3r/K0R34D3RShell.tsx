import { OracleShell, OraclePageHeader } from "@/components/arcane-tools/OracleShell";
import oracleStyles from "@/components/arcane-tools/oracle.module.css";
import { K0R34D3R_MOTTO, K0R34D3R_PRIVACY } from "@/lib/arcane-tools/k0r34d3r/types";

export function K0R34D3RShell({ children }: { children: React.ReactNode }) {
  return (
    <OracleShell backHref="/arcane-tools/k0r34d3r" backLabel="K0R34D3R">
      {children}
    </OracleShell>
  );
}

export function K0R34D3RPageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return <OraclePageHeader title={title} subtitle={subtitle} motto={K0R34D3R_MOTTO} />;
}

export function K0R34D3RPrivacyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={`${oracleStyles.safetyNotice} ${compact ? oracleStyles.safetyCompact : ""}`}>
      <p>{K0R34D3R_PRIVACY}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        Unsaved text lives only in this reading chamber. Saving adds it to your private shelf.
      </p>
    </aside>
  );
}
