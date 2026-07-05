import Link from "next/link";
import type { OracleSpreadDefinition } from "@/lib/arcane-tools/0rvcl3-types";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

export function OracleSpreadPicker({
  spreads,
  selected,
  onSelect,
  linkMode = false,
}: {
  spreads: OracleSpreadDefinition[];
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
            href={`/arcane-tools/0rvcl3/read?spread=${spread.slug}`}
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
              <span className={cn(styles.chip, "mt-4 inline-block")}>Select Spread</span>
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
            <span className={cn(styles.chip, "mt-4 inline-block")}>Select Spread</span>
          </button>
        ),
      )}
    </div>
  );
}

function SpreadInner({ spread }: { spread: OracleSpreadDefinition }) {
  return (
    <>
      <p className={styles.actionLabel}>{spread.cardCount} cards</p>
      <h3 className={styles.actionTitle}>{spread.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{spread.description}</p>
      <div className={`${styles.previewStrip} mt-3`}>
        {spread.positions.map((p) => (
          <span key={p.id} className={styles.previewChip}>
            {p.title}
          </span>
        ))}
      </div>
    </>
  );
}
