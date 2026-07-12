import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { SigilveinSafetyDisclosure, SigilveinSafetyPanel } from "@/components/arcane-tools/sigilvein/SigilveinSafetyPanel";
import { SigilveinSpreadPicker } from "@/components/arcane-tools/sigilvein/SigilveinSpreadPicker";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { SIGILVEIN_RUNES } from "@/lib/arcane-tools/sigilvein/runes";
import { SIGILVEIN_SPREADS } from "@/lib/arcane-tools/sigilvein/spreads";
import { SIGILVEIN_MOTTO } from "@/lib/arcane-tools/sigilvein/types";

export const metadata = {
  title: "SIGILVEIN",
  description: "Rune scanner, glyph archive, and underworld signal casting.",
};

export default async function SigilveinHomePage() {
  await requireApprovedAuth();

  const preview = SIGILVEIN_RUNES.slice(0, 6);

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools" backLabel="Arcane Tools">
        <div className={sigilStyles.landingHero}>
          <div className={sigilStyles.landingMain}>
            <OraclePageHeader
              title="SIGILVEIN"
              subtitle="Rune scanner / glyph archive / underworld signal casting."
              motto={SIGILVEIN_MOTTO}
            />

            <p className={sigilStyles.safetyChip}>Reflective Tool · Not Prophecy</p>

            <p className="mt-3 text-sm text-muted-foreground">
              Cast Elder Futhark-inspired glyphs through a Hades Watch myth-tech interface for journaling,
              symbolic reflection, creative prompts, and private signal analysis.
            </p>

            <div className={`${styles.grid} mt-6`}>
              <Link href="/arcane-tools/sigilvein/daily" className={styles.cardLink}>
                <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
                  <p className={styles.actionLabel}>Return-use · Not Prophecy</p>
                  <h2 className={styles.actionTitle}>Daily Glyph</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    A seeded daily signal stable for today — reflection, not fate.
                  </p>
                </article>
              </Link>
              <Link href="/arcane-tools/sigilvein/read?spread=single-glyph" className={styles.cardLink}>
                <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
                  <p className={styles.actionLabel}>Casting</p>
                  <h2 className={styles.actionTitle}>Open the Vein</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Choose a pattern, cast glyphs, return the signal.</p>
                </article>
              </Link>
              <Link href="/arcane-tools/sigilvein/runes" className={styles.cardLink}>
                <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
                  <p className={styles.actionLabel}>Archive</p>
                  <h2 className={styles.actionTitle}>Glyph Index</h2>
                  <p className="mt-2 text-sm text-muted-foreground">All 24 Elder Futhark runes with Hades Watch signals.</p>
                </article>
              </Link>
              <Link href="/arcane-tools/sigilvein/ledger" className={styles.cardLink}>
                <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
                  <p className={styles.actionLabel}>Private</p>
                  <h2 className={styles.actionTitle}>Signal Ledger</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Your saved casts and journal fragments.</p>
                </article>
              </Link>
              <Link href="/arcane-tools/sigilvein/settings" className={styles.cardLink}>
                <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
                  <p className={styles.actionLabel}>Preferences</p>
                  <h2 className={styles.actionTitle}>Settings</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Defaults, display, safety, and animation.</p>
                </article>
              </Link>
            </div>

            <div className="mt-6 lg:hidden">
              <SigilveinSafetyDisclosure />
            </div>
          </div>

          <div className={sigilStyles.landingSafetyRail}>
            <SigilveinSafetyPanel />
          </div>
        </div>

        <section className="mt-8">
          <h2 className={styles.sectionLabel}>Casting Patterns</h2>
          <SigilveinSpreadPicker spreads={SIGILVEIN_SPREADS} linkMode />
        </section>

        <section className={`${styles.panel} mt-8 rounded-sm`}>
          <p className={styles.sectionLabel}>Glyph preview</p>
          <div className={styles.previewStrip}>
            {preview.map((r) => (
              <Link key={r.slug} href={`/arcane-tools/sigilvein/runes/${r.slug}`} className={styles.previewChip}>
                {r.unicodeGlyph} {r.runeName}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Take what is useful. Leave what is not.</p>
        </section>
      </OracleShell>
    </PageShell>
  );
}
