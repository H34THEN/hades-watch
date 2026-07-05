import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import styles from "@/components/mmo/expanded-play.module.css";
import circeStyles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = {
  title: "Arcane Tools",
  description: "Private utilities and companion systems for the Underwatch.",
};

const FUTURE_TOOLS = [
  { title: "Signal Reader", note: "Coming later" },
  { title: "k0R34DER", note: "Coming later" },
  { title: "4R3S", note: "Coming later" },
  { title: "Device Sync", note: "Coming later" },
];

export default async function ArcaneToolsPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <div className={styles.inner}>
        <header className="mb-8">
          <h1 className={styles.heroTitle}>Arcane Tools</h1>
          <p className={styles.heroSubtitle}>
            Private utilities, signal instruments, and companion systems for the Underwatch.
          </p>
        </header>

        <div className={styles.grid}>
          <Link href="/arcane-tools/circe" className={styles.cardLink}>
            <article className={`${circeStyles.panel} ${circeStyles.panelMagenta} ${circeStyles.actionCard} rounded-sm`}>
              <p className={circeStyles.actionLabel}>Companion</p>
              <h2 className={circeStyles.actionTitle}>CIRCE</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Private emotional telemetry, mood colors, body signals, pattern review, and regulation
                tools.
              </p>
              <p className="mt-4 font-mono text-xs tracking-widest text-primary uppercase">Open CIRCE</p>
            </article>
          </Link>

          <Link href="/arcane-tools/0rvcl3" className={styles.cardLink}>
            <article className={`${circeStyles.panel} ${circeStyles.actionCard} rounded-sm`}>
              <p className={circeStyles.actionLabel}>Oracle</p>
              <h2 className={circeStyles.actionTitle}>0RVCL3</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                A symbolic tarot terminal using a full 78-card Hades Watch deck for reflective readings
                and journaling.
              </p>
              <p className="mt-4 font-mono text-xs tracking-widest text-primary uppercase">Open 0RVCL3</p>
            </article>
          </Link>

          <Link href="/arcane-tools/gl1tch-lexicon" className={styles.cardLink}>
            <article className={`${circeStyles.panel} ${circeStyles.actionCard} rounded-sm`}>
              <p className={circeStyles.actionLabel}>Language / Signal</p>
              <h2 className={circeStyles.actionTitle}>GL1TCH LEXICON</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                A living archive of algospeak, leetspeak, platform-coded language, and online speech drift.
              </p>
              <p className="mt-4 font-mono text-xs tracking-widest text-primary uppercase">Open Lexicon</p>
            </article>
          </Link>

          <Link href="/arcane-tools/auxiliary-panzer" className={styles.cardLink}>
            <article className={`${circeStyles.panel} ${circeStyles.actionCard} rounded-sm`}>
              <p className={circeStyles.actionLabel}>Character / Dossier Tools</p>
              <h2 className={circeStyles.actionTitle}>AUXILIARY PANZER</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                A cyberpunk-gothic tabletop character forge for building, randomizing, saving, and exporting fantasy dossiers.
              </p>
              <p className="mt-4 font-mono text-xs tracking-widest text-primary uppercase">Open Build Console</p>
            </article>
          </Link>

          <Link href="/arcane-tools/sigilvein" className={styles.cardLink}>
            <article className={`${circeStyles.panel} ${circeStyles.actionCard} rounded-sm`}>
              <p className={circeStyles.actionLabel}>Reflective Tool · Not Prophecy</p>
              <h2 className={circeStyles.actionTitle}>SIGILVEIN</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Rune scanner / glyph archive / underworld signal casting. Cast Elder Futhark-inspired glyphs for
                journaling, symbolic reflection, and private signal analysis.
              </p>
              <p className="mt-4 font-mono text-xs tracking-widest text-primary uppercase">Open the Vein</p>
            </article>
          </Link>

          {FUTURE_TOOLS.map((tool) => (
            <div
              key={tool.title}
              className={`${circeStyles.panel} ${circeStyles.actionCard} rounded-sm opacity-50`}
            >
              <p className={circeStyles.actionLabel}>Future</p>
              <h2 className={circeStyles.actionTitle}>{tool.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{tool.note}</p>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
