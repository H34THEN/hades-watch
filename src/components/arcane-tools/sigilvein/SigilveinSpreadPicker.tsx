import Link from "next/link";
import type { SigilveinSpread } from "@/lib/arcane-tools/sigilvein/types";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

export function SigilveinSpreadPicker({
  spreads,
  selected,
  onSelect,
  linkMode = false,
}: {
  spreads: SigilveinSpread[];
  selected?: string;
  onSelect?: (slug: string) => void;
  linkMode?: boolean;
}) {
  return (
    <div className={styles.grid}>
      {spreads.map((spread) =>
        linkMode || !onSelect ? (
          <Link
            key={spread.slug}
            href={`/arcane-tools/sigilvein/read?spread=${spread.slug}`}
            className={styles.cardLink}
          >
            <article
              className={cn(
                styles.panel,
                styles.actionCard,
                "rounded-sm h-full",
                selected === spread.slug && styles.panelAccent,
              )}
            >
              <SpreadInner spread={spread} />
              <span className={cn(styles.chip, "mt-4 inline-block")}>Select Pattern</span>
            </article>
          </Link>
        ) : (
          <button
            key={spread.slug}
            type="button"
            className={cn(
              styles.panel,
              styles.actionCard,
              "rounded-sm text-left w-full h-full",
              selected === spread.slug && styles.panelAccent,
            )}
            onClick={() => onSelect(spread.slug)}
          >
            <SpreadInner spread={spread} />
            <span className={cn(styles.chip, "mt-4 inline-block")}>Select Pattern</span>
          </button>
        ),
      )}
    </div>
  );
}

function SpreadInner({ spread }: { spread: SigilveinSpread }) {
  return (
    <>
      <p className={styles.actionLabel}>{spread.runeCount} glyph{spread.runeCount === 1 ? "" : "s"}</p>
      <h3 className={styles.actionTitle}>{spread.title}</h3>
      {spread.subtitle ? (
        <p className="mt-1 text-xs text-muted-foreground">{spread.subtitle}</p>
      ) : null}
      <p className="mt-2 text-sm text-muted-foreground">{spread.purpose}</p>
      <div className={`${styles.previewStrip} mt-3`}>
        {spread.positions.map((p) => (
          <span key={p.id} className={styles.previewChip}>
            {p.label}
          </span>
        ))}
      </div>
      {spread.safetyNote ? (
        <p className="mt-2 text-xs text-muted-foreground">{spread.safetyNote}</p>
      ) : null}
    </>
  );
}
