import type { OracleDeckCard } from "@/lib/arcane-tools/0rvcl3-types";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

function suitClass(suit?: string): string {
  if (suit === "wands") return styles.cardFaceMinorWands;
  if (suit === "cups") return styles.cardFaceMinorCups;
  if (suit === "swords") return styles.cardFaceMinorSwords;
  if (suit === "pentacles") return styles.cardFaceMinorPentacles;
  return "";
}

function suitGlyph(card: OracleDeckCard): string {
  if (card.arcana === "major") return "Major · Gate";
  if (card.suit === "wands") return "Wands · Relay";
  if (card.suit === "cups") return "Cups · Vessel";
  if (card.suit === "swords") return "Swords · Blade";
  if (card.suit === "pentacles") return "Pentacles · Relic";
  return "Signal";
}

export function OracleCardFace({
  card,
  reversed = false,
  compact = false,
  lowStim = false,
}: {
  card: OracleDeckCard;
  reversed?: boolean;
  compact?: boolean;
  lowStim?: boolean;
}) {
  return (
    <div
      className={cn(
        styles.cardFace,
        card.arcana === "major" && styles.cardFaceMajor,
        suitClass(card.suit),
        reversed && styles.cardFaceReversed,
        lowStim && styles.lowStim,
        compact && "min-h-[7rem] p-3",
      )}
    >
      {reversed ? <span className={styles.reversedBadge}>Reversed</span> : null}
      <p className={styles.cardGlyph}>{suitGlyph(card)}</p>
      <p className={styles.cardStandardName}>{card.standardName}</p>
      <p className={styles.cardOracleTitle}>{card.oracleTitle}</p>
      {!compact ? (
        <div className={styles.keywordRow}>
          {card.keywords.slice(0, 4).map((k) => (
            <span key={k} className={styles.keyword}>
              {k}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
