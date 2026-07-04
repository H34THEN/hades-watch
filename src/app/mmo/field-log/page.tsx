import { PageShell } from "@/components/layout/PageShell";
import { MmoTextNav } from "@/components/mmo/MmoTextNav";
import { FieldLogFeedClient } from "@/components/rewards/FieldLogFeedClient";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/text-mmo.module.css";
import { getPlayerGameplayTrace } from "@/lib/queries/player-trace";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Field Log // Dead Index Trace",
  description:
    "A record of completed signals, mission echoes, Dead Drops, Field Logs, and earned relic traces.",
};

export default async function MmoFieldLogPage() {
  const user = await requireAuth();
  const items = await getPlayerGameplayTrace(user.id);

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <h1 className={styles.heroTitle}>Field Log // Dead Index Trace</h1>
      <p className={styles.heroSubtitle}>
        A record of your completed signals, mission echoes, Dead Drops, Field Logs, and earned relic
        traces.
      </p>
      <MmoTextNav active="/mmo/field-log" />

      <TerminalPanel title="field_log.dead_index">
        <FieldLogFeedClient items={items} />
      </TerminalPanel>

      <p className="mt-4 font-mono text-[10px] text-muted-foreground">
        Private proof text, contact details, and rejected submission bodies are never shown here.
      </p>
    </PageShell>
  );
}
