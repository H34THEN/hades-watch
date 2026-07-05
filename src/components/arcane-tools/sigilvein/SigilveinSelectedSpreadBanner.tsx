import type { SigilveinSpread } from "@/lib/arcane-tools/sigilvein/types";
import styles from "@/components/arcane-tools/oracle.module.css";

export function SigilveinSelectedSpreadBanner({ spread }: { spread: SigilveinSpread }) {
  return (
    <div className={`${styles.panel} ${styles.panelAccent} rounded-sm`}>
      <p className={styles.sectionLabel}>Casting Pattern</p>
      <h2 className="mt-1 font-mono text-lg tracking-widest uppercase">{spread.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {spread.runeCount} glyph{spread.runeCount === 1 ? "" : "s"} · {spread.purpose}
      </p>
    </div>
  );
}
