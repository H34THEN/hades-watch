import { OracleShell, OraclePageHeader } from "@/components/arcane-tools/OracleShell";
import { GLITCH_LEXICON_MOTTO, GLITCH_LEXICON_SAFETY } from "@/lib/arcane-tools/gl1tch-lexicon-types";
import styles from "@/components/arcane-tools/oracle.module.css";

export function LexiconShell({
  children,
  backHref = "/arcane-tools/gl1tch-lexicon",
  backLabel = "GL1TCH LEXICON",
}: {
  children: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return <OracleShell backHref={backHref} backLabel={backLabel}>{children}</OracleShell>;
}

export function LexiconPageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return <OraclePageHeader title={title} subtitle={subtitle} motto={GLITCH_LEXICON_MOTTO} />;
}

export function LexiconSafetyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={`${styles.safetyNotice} ${compact ? styles.safetyCompact : ""}`}>
      <p>{GLITCH_LEXICON_SAFETY}</p>
      <p className="mt-2 italic">{GLITCH_LEXICON_MOTTO}</p>
      {!compact ? (
        <p className="mt-2 text-xs">
          For crisis support in the U.S., call or text 988. Seek appropriate real-world help for
          medical, legal, or safety concerns.
        </p>
      ) : null}
    </aside>
  );
}
