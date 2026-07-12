import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import styles from "@/components/mmo/expanded-play.module.css";
import circeStyles from "@/components/circe/circe.module.css";
import oracleStyles from "@/components/arcane-tools/oracle.module.css";
import { SigilveinDailyPreviewCard } from "@/components/arcane-tools/sigilvein/SigilveinDailyPreviewCard";
import { SigilveinThemeProvider } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import {
  FUTURE_ARCANE_TOOLS,
  getArcaneToolsForHub,
  type ArcaneToolDefinition,
} from "@/lib/arcane-tools/registry";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getUserSigilveinThemeUnlockKeys } from "@/lib/rewards/unlocks";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Arcane Tools",
  description: "Private utilities and companion systems for the Underwatch.",
};

function ArcaneToolHubCard({ tool }: { tool: ArcaneToolDefinition }) {
  return (
    <Link href={tool.href} className={styles.cardLink}>
      <article
        className={cn(
          circeStyles.panel,
          circeStyles.actionCard,
          "rounded-sm",
          tool.hubPanelVariant === "magenta" && circeStyles.panelMagenta,
        )}
      >
        {tool.hubLabel ? <p className={circeStyles.actionLabel}>{tool.hubLabel}</p> : null}
        <h2 className={circeStyles.actionTitle}>{tool.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
        {tool.badge ? (
          <p className="mt-2 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
            {tool.badge}
          </p>
        ) : null}
        <p className="mt-4 font-mono text-xs tracking-widest text-primary uppercase">{tool.cta}</p>
      </article>
    </Link>
  );
}

export default async function ArcaneToolsPage() {
  const user = await requireApprovedAuth();
  const unlockedKeys = await getUserSigilveinThemeUnlockKeys(user.id);
  const hubTools = getArcaneToolsForHub();
  const beforeSigilvein = hubTools.filter((tool) => tool.hubOrder < 50);
  const afterSigilvein = hubTools.filter((tool) => tool.hubOrder >= 50);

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
            {beforeSigilvein.map((tool) => (
              <ArcaneToolHubCard key={tool.id} tool={tool} />
            ))}

            <SigilveinDailyPreviewCard userId={user.id} />

            {afterSigilvein.map((tool) => (
              <ArcaneToolHubCard key={tool.id} tool={tool} />
            ))}

            {FUTURE_ARCANE_TOOLS.map((tool) => (
              <div
                key={tool.id}
                className={`${circeStyles.panel} ${circeStyles.actionCard} rounded-sm opacity-50`}
              >
                <p className={circeStyles.actionLabel}>Future</p>
                <h2 className={circeStyles.actionTitle}>{tool.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{tool.subtitle}</p>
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
