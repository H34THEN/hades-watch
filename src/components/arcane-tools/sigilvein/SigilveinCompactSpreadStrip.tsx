import type { SigilveinSpread } from "@/lib/arcane-tools/sigilvein/types";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";

export function SigilveinCompactSpreadStrip({
  spread,
  meta,
}: {
  spread: SigilveinSpread;
  meta?: string;
}) {
  return (
    <div className={sigilStyles.castCompactSpread}>
      <span className={sigilStyles.castCompactSpreadTitle}>{spread.title}</span>
      <span className={sigilStyles.castCompactSpreadMeta}>
        {spread.runeCount} glyph{spread.runeCount === 1 ? "" : "s"}
        {meta ? ` · ${meta}` : null}
      </span>
    </div>
  );
}
