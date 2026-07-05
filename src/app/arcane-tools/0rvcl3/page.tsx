import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { OracleSafetyNotice } from "@/components/arcane-tools/OracleSafetyNotice";
import { OracleSpreadPicker } from "@/components/arcane-tools/OracleSpreadPicker";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { ORVCL3_CARDS, ORVCL3_DECK_DESCRIPTION, ORVCL3_SPREADS } from "@/lib/arcane-tools/0rvcl3-deck";
import { ORVCL3_MOTTO } from "@/lib/arcane-tools/0rvcl3-types";

export const metadata = {
  title: "0RVCL3",
  description: "Hades Watch tarot terminal for symbolic reflection.",
};

export default async function Orvcl3HomePage() {
  await requireApprovedAuth();

  const preview = ORVCL3_CARDS.filter((c) => c.arcana === "major").slice(0, 6);

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell>
        <OraclePageHeader
          title="0RVCL3"
          subtitle="A Hades Watch tarot terminal for symbolic reflection, journaling, and better questions."
          motto={ORVCL3_MOTTO}
        />

        <OracleSafetyNotice compact />

        <p className="mt-4 text-sm text-muted-foreground">{ORVCL3_DECK_DESCRIPTION}</p>
        <p className="mt-2 text-sm">0RVCL3 is a mirror, not a verdict. The cards do not decide for you.</p>

        <div className={`${styles.grid} mt-6`}>
          <Link href="/arcane-tools/0rvcl3/read" className={styles.cardLink}>
            <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
              <p className={styles.actionLabel}>Reading</p>
              <h2 className={styles.actionTitle}>Start Reading</h2>
              <p className="mt-2 text-sm text-muted-foreground">Choose a spread, shuffle, and draw.</p>
            </article>
          </Link>
          <Link href="/arcane-tools/0rvcl3/deck" className={styles.cardLink}>
            <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
              <p className={styles.actionLabel}>Deck</p>
              <h2 className={styles.actionTitle}>Browse Deck</h2>
              <p className="mt-2 text-sm text-muted-foreground">All 78 cards with full meanings.</p>
            </article>
          </Link>
          <Link href="/arcane-tools/0rvcl3/history" className={styles.cardLink}>
            <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
              <p className={styles.actionLabel}>Private</p>
              <h2 className={styles.actionTitle}>Saved Readings</h2>
              <p className="mt-2 text-sm text-muted-foreground">Your private reading history.</p>
            </article>
          </Link>
        </div>

        <section className="mt-8">
          <h2 className={styles.sectionLabel}>Spreads</h2>
          <OracleSpreadPicker spreads={ORVCL3_SPREADS} />
        </section>

        <section className={`${styles.panel} mt-8 rounded-sm`}>
          <p className={styles.sectionLabel}>Major arcana preview</p>
          <div className={styles.previewStrip}>
            {preview.map((c) => (
              <span key={c.slug} className={styles.previewChip}>
                {c.oracleTitle}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Take what is useful. Leave what is not.</p>
        </section>
      </OracleShell>
    </PageShell>
  );
}
