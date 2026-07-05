import styles from "@/components/arcane-tools/oracle.module.css";
import { getOrvcl3DeckStatus } from "@/lib/arcane-tools/0rvcl3-deck-status";
import { ORVCL3_SPREADS } from "@/lib/arcane-tools/0rvcl3-spreads";

export function OracleDeckStatus() {
  const deck = getOrvcl3DeckStatus();

  return (
    <div className={`${styles.panel} rounded-sm p-4`}>
      <p className={styles.sectionLabel}>Deck Status</p>
      <dl className="mt-3 grid gap-2 font-mono text-sm">
        <Row label="Total cards" value={String(deck.total)} />
        <Row label="Major Arcana" value={String(deck.major)} />
        <Row label="Wands" value={String(deck.wands)} />
        <Row label="Cups" value={String(deck.cups)} />
        <Row label="Swords" value={String(deck.swords)} />
        <Row label="Pentacles" value={String(deck.pentacles)} />
        <Row label="Spreads" value={String(ORVCL3_SPREADS.length)} />
        <Row label="Source" value={deck.sourceMd} />
        <Row label="Generated" value={deck.generatedTs} />
        <Row label="Validation" value={deck.valid ? "OK (78 cards)" : "Mismatch — regenerate deck"} />
      </dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 border-b border-border/40 pb-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right text-primary">{value}</dd>
    </div>
  );
}
