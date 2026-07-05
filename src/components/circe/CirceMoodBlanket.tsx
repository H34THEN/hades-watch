"use client";

import Link from "next/link";
import type { CirceBlanketCell } from "@/lib/circe/cards";
import type { ResolvedCirceDisplay } from "@/lib/circe/display-settings";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

export function CirceMoodBlanket({
  cells,
  display,
}: {
  cells: CirceBlanketCell[];
  display?: ResolvedCirceDisplay;
}) {
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">
        Only you decide what these colors mean.
      </p>
      <div className={styles.blanketGrid}>
        {cells.map((cell) => {
          const content = (
            <div
              className={cn(
                styles.blanketCell,
                !cell.colorHex && styles.blanketCellEmpty,
                display?.lowStim && styles.blanketCellLowStim,
                !display?.lowStim && display?.effectiveGlow && cell.colorHex && styles.blanketCellGlow,
              )}
              style={{ backgroundColor: cell.colorHex ?? undefined }}
              title={cell.label}
              aria-label={cell.label}
            >
              {cell.entryMode === "REGULATION" ? (
                <span className={styles.blanketRegRing} aria-hidden />
              ) : null}
            </div>
          );
          return cell.href ? (
            <Link key={cell.id} href={cell.href}>
              {content}
            </Link>
          ) : (
            <div key={cell.id}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
