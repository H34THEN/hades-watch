import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import styles from "@/components/mmo/expanded-play.module.css";
import circeStyles from "@/components/circe/circe.module.css";
import oracleStyles from "@/components/arcane-tools/oracle.module.css";
import { SigilveinDailyPreviewCard } from "@/components/arcane-tools/sigilvein/SigilveinDailyPreviewCard";
import { SigilveinThemeProvider } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getUserSigilveinThemeUnlockKeys } from "@/lib/rewards/unlocks";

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
  const user = await requireApprovedAuth();
  const unlockedKeys = await getUserSigilveinThemeUnlockKeys(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <SigilveinThemeProvider unlockedKeys={unlockedKeys}>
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

          <SigilveinDailyPreviewCard userId={user.id} />

          <Link href="/arcane-tools/asclepian-atlas" className={styles.cardLink}>
            <article className={`${circeStyles.panel} ${circeStyles.panelMagenta} ${circeStyles.actionCard} rounded-sm`}>
              <p className={circeStyles.actionLabel}>Body Tracking · Private</p>
              <h2 className={circeStyles.actionTitle}>ASCLEPIAN ATLAS</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Full-body check-ins, sensation mapping, and private physical signal tracking. Not diagnosis.
              </p>
              <p className="mt-2 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                Private · Body Map · Not Diagnosis
              </p>
              <p className="mt-4 font-mono text-xs tracking-widest text-primary uppercase">Open the Atlas</p>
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

        <p className="mt-6 text-sm">
          <Link href="/arcane-tools/sigilvein" className={`${oracleStyles.cardLink} text-primary hover:underline`}>
            Open full SIGILVEIN hub
          </Link>
        </p>
      </div>
      </SigilveinThemeProvider>
    </PageShell>
  );
}
