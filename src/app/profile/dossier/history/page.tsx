import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { FieldLogCard } from "@/components/rewards/FieldLogCard";
import { RewardGrantList } from "@/components/rewards/RewardGrantList";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { CommandButton } from "@/components/terminal/CommandButton";
import { getDossierHistorySummary } from "@/lib/queries/player-trace";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Dossier History // Operative Record",
  description:
    "Your public and private traces through the Underwatch, from first signals to earned marks.",
};

export default async function DossierHistoryPage() {
  const user = await requireAuth();
  const history = await getDossierHistorySummary(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <header className="mb-8">
        <p className="font-mono text-[10px] tracking-[0.3em] text-primary uppercase">
          Character Dossier
        </p>
        <h1 className="mt-2 font-mono text-2xl tracking-widest uppercase md:text-3xl">
          Dossier History // Operative Record
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
          Your public and private traces through the Underwatch, from first signals to earned marks.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/mmo/field-log">
            <CommandButton size="sm">Open Field Log</CommandButton>
          </Link>
          <Link href="/mmo/missions">
            <CommandButton size="sm" variant="outline">
              Missions
            </CommandButton>
          </Link>
          <Link href="/dead-drops">
            <CommandButton size="sm" variant="outline">
              Dead Drops
            </CommandButton>
          </Link>
          <Link href="/mmo/daily-signals">
            <CommandButton size="sm" variant="outline">
              Daily Signals
            </CommandButton>
          </Link>
          <Link href="/community/public-works">
            <CommandButton size="sm" variant="outline">
              Public Works
            </CommandButton>
          </Link>
          <Link href="/mmo/onboarding">
            <CommandButton size="sm" variant="outline">
              New Operative Path
            </CommandButton>
          </Link>
          <Link href="/profile/world">
            <CommandButton size="sm" variant="outline">
              Profile World
            </CommandButton>
          </Link>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <TerminalPanel title="dossier.recent_missions">
          {history.recentMissions.length === 0 ? (
            <p className="font-mono text-sm text-muted-foreground">No mission traces yet.</p>
          ) : (
            <div className="space-y-3">
              {history.recentMissions.map((item) => (
                <FieldLogCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel title="dossier.recent_dead_drops">
          {history.recentDrops.length === 0 ? (
            <p className="font-mono text-sm text-muted-foreground">No Dead Drop traces yet.</p>
          ) : (
            <div className="space-y-3">
              {history.recentDrops.map((item) => (
                <FieldLogCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel title="dossier.daily_signals">
          {history.recentDailySignals.length === 0 ? (
            <p className="font-mono text-sm text-muted-foreground">No Daily Signal traces yet.</p>
          ) : (
            <div className="space-y-3">
              {history.recentDailySignals.map((item) => (
                <FieldLogCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel title="dossier.faction_calls">
          {history.recentFactionCalls.length === 0 ? (
            <p className="font-mono text-sm text-muted-foreground">No Faction Call traces yet.</p>
          ) : (
            <div className="space-y-3">
              {history.recentFactionCalls.map((item) => (
                <FieldLogCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel title="dossier.public_works">
          {history.recentPublicWorks.length === 0 ? (
            <p className="font-mono text-sm text-muted-foreground">No Public Works traces yet.</p>
          ) : (
            <div className="space-y-3">
              {history.recentPublicWorks.map((item) => (
                <FieldLogCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel title="dossier.forum_quests">
          {history.recentForumQuests.length === 0 ? (
            <p className="font-mono text-sm text-muted-foreground">No Forum Quest traces yet.</p>
          ) : (
            <div className="space-y-3">
              {history.recentForumQuests.map((item) => (
                <FieldLogCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel title="dossier.guild_projects">
          {history.recentGuildProjects.length === 0 ? (
            <p className="font-mono text-sm text-muted-foreground">No Guild Project traces yet.</p>
          ) : (
            <div className="space-y-3">
              {history.recentGuildProjects.map((item) => (
                <FieldLogCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel title="dossier.recent_field_logs">
          {history.recentLogs.length === 0 ? (
            <p className="font-mono text-sm text-muted-foreground">No Field Log entries yet.</p>
          ) : (
            <div className="space-y-3">
              {history.recentLogs.map((item) => (
                <FieldLogCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel title="dossier.rewards">
          <p className="mb-3 font-mono text-[10px] text-muted-foreground">
            {history.pendingCount > 0
              ? `${history.pendingCount} item(s) pending review.`
              : "Reward hooks and grants from missions and Dead Drops."}
          </p>
          <RewardGrantList rewards={history.rewards} />
        </TerminalPanel>
      </div>
    </PageShell>
  );
}
