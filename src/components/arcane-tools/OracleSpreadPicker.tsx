import Link from "next/link";
import type { OracleSpreadDefinition } from "@/lib/arcane-tools/0rvcl3-types";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

export function OracleSpreadPicker({
  spreads,
  selected,
  onSelect,
}: {
  spreads: OracleSpreadDefinition[];
  selected?: string;
  onSelect?: (slug: string) => void;
  linkMode?: boolean;
}) {
  return (
    <div className={styles.grid}>
      {spreads.map((spread) =>
        onSelect ? (
          <button
            key={spread.slug}
            type="button"
            className={cn(
              styles.panel,
              styles.actionCard,
              "rounded-sm text-left w-full",
              selected === spread.slug && styles.panelAccent,
            )}
            onClick={() => onSelect(spread.slug)}
          >
            <SpreadInner spread={spread} />
          </button>
        ) : (
          <Link key={spread.slug} href={`/arcane-tools/0rvcl3/read?spread=${spread.slug}`} className={styles.cardLink}>
            <article className={cn(styles.panel, styles.actionCard, "rounded-sm")}>
              <SpreadInner spread={spread} />
            </article>
          </Link>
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
      <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
        {spread.positions.map((p) => (
          <li key={p.id}>
            <span className="text-primary">{p.title}</span> — {p.description}
          </li>
        ))}
      </ul>
    </>
  );
}
