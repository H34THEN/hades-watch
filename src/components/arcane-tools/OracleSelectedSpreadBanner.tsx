import Link from "next/link";
import type { OracleSpreadDefinition } from "@/lib/arcane-tools/0rvcl3-types";
import styles from "@/components/arcane-tools/oracle.module.css";

export function OracleSelectedSpreadBanner({
  spread,
  onChangeSpreadHref = "/arcane-tools/0rvcl3/read",
}: {
  spread: OracleSpreadDefinition;
  onChangeSpreadHref?: string;
}) {
  return (
    <aside className={`${styles.panel} ${styles.panelAccent} rounded-sm`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={styles.sectionLabel}>Selected Spread</p>
          <h2 className="mt-1 font-mono text-lg tracking-wide">{spread.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{spread.description}</p>
        </div>
        <div className="text-right text-sm">
          <p className="font-mono text-primary">{spread.cardCount} cards</p>
          <Link href={onChangeSpreadHref} className="mt-2 inline-block text-xs text-primary hover:underline">
            Change Spread
          </Link>
        </div>
      </div>
      <div className={`${styles.previewStrip} mt-3`}>
        {spread.positions.map((p) => (
          <span key={p.id} className={styles.previewChip}>
            {p.title}
          </span>
        ))}
      </div>
    </aside>
  );
}
