import Link from "next/link";
import { cn } from "@/lib/utils";
import { PageShell } from "@/components/layout/PageShell";
import { MmoTextNav } from "@/components/mmo/MmoTextNav";
import { PlayPromptCard } from "@/components/mmo/PlayPromptCard";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import { getPromptsByFunction } from "@/lib/queries/expanded-play";
import { getSessionUser, isApprovedUser, requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Weekly Faction Calls // Cell Signals",
  description:
    "Faction-specific prompts for safe contribution, accessibility, lore, repair, puzzles, and community care.",
};

const FACTIONS = [
  { slug: "all", label: "All Factions" },
  { slug: "asclepian-veil", label: "Asclepian Veil" },
  { slug: "oracular-circuit", label: "Oracular Circuit" },
  { slug: "myrmidon-grinders", label: "Myrmidon Grinders" },
  { slug: "daedalus-foundry", label: "Daedalus Foundry" },
  { slug: "styx-rats", label: "Styx Rats" },
  { slug: "chthonic-uprising", label: "Chthonic Uprising" },
] as const;

export default async function FactionCallsPage({
  searchParams,
}: {
  searchParams: Promise<{ faction?: string }>;
}) {
  await requireAuth();
  const user = await getSessionUser();
  const { faction } = await searchParams;
  const filterFaction = faction && faction !== "all" ? faction : undefined;
  const calls = await getPromptsByFunction("weekly-faction-calls", {
    userId: user?.id,
    factionSlug: filterFaction,
  });

  const grouped = FACTIONS.filter((f) => f.slug !== "all").map((f) => ({
    ...f,
    calls: calls.filter((c) => c.factionSlug === f.slug),
  }));

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <h1 className={styles.heroTitle}>WEEKLY FACTION CALLS // CELL SIGNALS</h1>
      <p className={styles.heroSubtitle}>
        Faction-specific prompts for safe contribution, accessibility, lore, repair, puzzles, and
        community care.
      </p>
      <MmoTextNav active="/mmo/faction-calls" />

      {(!user || !isApprovedUser(user)) && (
        <TerminalPanel title="clearance.pending" className="mb-6" status="warning">
          <p className="font-mono text-sm text-muted-foreground">
            Faction call submissions require operative approval.
          </p>
        </TerminalPanel>
      )}

      <nav className={styles.filterRow} aria-label="Filter by faction">
        {FACTIONS.map((f) => (
          <Link
            key={f.slug}
            href={f.slug === "all" ? "/mmo/faction-calls" : `/mmo/faction-calls?faction=${f.slug}`}
            className={cn(styles.filterLink, (filterFaction ?? "all") === f.slug && styles.filterActive)}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {filterFaction ? (
        <div className={styles.grid}>
          {calls.map((call) => (
            <PlayPromptCard key={call.id} prompt={call} showForm returnHref="/mmo/faction-calls" />
          ))}
        </div>
      ) : (
        grouped.map(
          (group) =>
            group.calls.length > 0 && (
              <section key={group.slug} className="mb-10">
                <h2 className="mb-4 font-mono text-xs tracking-widest text-muted-foreground uppercase">
                  {group.label}
                </h2>
                <div className={styles.grid}>
                  {group.calls.map((call) => (
                    <PlayPromptCard
                      key={call.id}
                      prompt={call}
                      showForm
                      returnHref="/mmo/faction-calls"
                    />
                  ))}
                </div>
              </section>
            ),
        )
      )}

      <p className={styles.safetyNote}>
        Chthonic Uprising calls require Owner/Admin publishing or recognition. Faction leaders may
        draft calls but cannot bypass admin safety review.
      </p>
    </PageShell>
  );
}
