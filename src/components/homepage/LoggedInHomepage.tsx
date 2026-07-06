import Link from "next/link";
import { DashboardCard } from "@/components/cards/DashboardCard";
import styles from "@/components/homepage/homepage.module.css";
import { MmoHubStatusStrip } from "@/components/mmo/MmoHubStatusStrip";
import { OnboardingHubCard } from "@/components/mmo/OnboardingHubCard";
import { CommandButton } from "@/components/terminal/CommandButton";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import type { HomepageData } from "@/lib/homepage/queries";
import { getNewOperativeOnboardingProgress } from "@/lib/mmo/onboarding-progress";

const ARCANE_TOOLS = [
  { title: "CIRCE", copy: "Private emotional telemetry and regulation tools.", href: "/arcane-tools/circe" },
  { title: "SIGILVEIN", copy: "Elder Futhark rune casting and daily glyph signals.", href: "/arcane-tools/sigilvein" },
  { title: "0RVCL3", copy: "Symbolic tarot terminal for reflective readings.", href: "/arcane-tools/0rvcl3" },
  { title: "GL1TCH LEXICON", copy: "Algospeak and platform-coded language archive.", href: "/arcane-tools/gl1tch-lexicon" },
  { title: "AUXILIARY PANZER", copy: "Tabletop character forge and dossier export.", href: "/arcane-tools/auxiliary-panzer" },
] as const;

const SIGNAL_FEED = [
  { title: "Archive", copy: "The Archive remembers what the surface buries.", href: "/archive" },
  { title: "Ciphers", copy: "Crack Oracular transmissions and unlock Dead Index fragments.", href: "/ciphers" },
  { title: "Ghost in Tech", copy: "Repo relics, open-source tools, and privacy projects.", href: "/archive/ghost-in-tech" },
  { title: "State of Affairs", copy: "Public-interest signals and digital-rights dispatches.", href: "/archive/state-of-affairs" },
  { title: "Transmissions", copy: "Announcements, lore drops, and Underwatch dispatches.", href: "/dashboard/transmissions" },
] as const;

export async function LoggedInHomepage({ user, data }: { user: { id: string }; data: HomepageData }) {
  const onboardingProgress = await getNewOperativeOnboardingProgress(user.id);
  const { context, callsign, displayTitle } = data;
  const nextEvent = data.upcomingEvents[0];
  const factionLabel = context.character?.factionName ?? "No primary cell selected";

  return (
    <div className={styles.shell}>
      <section className={styles.commandHero} aria-labelledby="command-heading">
        <p className={styles.sectionTitle}>Underwatch Command</p>
        <h1 id="command-heading" className={styles.commandTitle}>
          Welcome back, {callsign}
        </h1>
        <p className={styles.plainExplain}>Your field ledger is awake.</p>
        <p className={styles.commandMeta}>
          Faction signal: {factionLabel}
          {" · "}
          Current title: {displayTitle}
          {" · "}
          Badge count: {context.badgeCount}
          {" · "}
          Active missions: {context.activeMissionCount}
          {" · "}
          Transmissions: {data.transmissions.length}
          {nextEvent ? ` · Next event: ${nextEvent.title}` : ""}
        </p>
        <div className={`${styles.heroActions} justify-start`}>
          <Link href="/mmo">
            <CommandButton>Continue Field Ops</CommandButton>
          </Link>
          <Link href="/profile/dossier">
            <CommandButton variant="outline">Open Dossier</CommandButton>
          </Link>
          <Link href="/profile/avatar">
            <CommandButton variant="outline">Update Avatar</CommandButton>
          </Link>
          <Link href="/mmo/missions">
            <CommandButton variant="outline">View Missions</CommandButton>
          </Link>
          <Link href="/dashboard/transmissions">
            <CommandButton variant="outline">Read Transmissions</CommandButton>
          </Link>
        </div>
      </section>

      <MmoHubStatusStrip context={context} />

      {!onboardingProgress.pathComplete ? (
        <div className="my-8">
          <OnboardingHubCard progress={onboardingProgress} loggedIn />
        </div>
      ) : null}

      {data.isModerator && data.modStats && data.modStats.open > 0 ? (
        <TerminalPanel title="steward.console" className={`mb-8 ${styles.staffPanel}`}>
          <p className="font-mono text-sm text-destructive">
            {data.modStats.open} open moderation report{data.modStats.open !== 1 ? "s" : ""} require attention.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/moderation">
              <CommandButton size="sm">Moderation Queue</CommandButton>
            </Link>
            <Link href="/moderation/reports">
              <CommandButton size="sm" variant="outline">
                Reports
              </CommandButton>
            </Link>
          </div>
        </TerminalPanel>
      ) : null}

      {data.isAdmin ? (
        <TerminalPanel title="steward.console" className={`mb-8 ${styles.staffPanel}`}>
          <p className="mb-3 text-sm text-muted-foreground">
            Steward shortcuts — player dashboard remains below.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin">
              <CommandButton size="sm">Admin Console</CommandButton>
            </Link>
            <Link href="/admin/users">
              <CommandButton size="sm" variant="outline">
                Users{data.pendingUserCount != null ? ` (${data.pendingUserCount} pending)` : ""}
              </CommandButton>
            </Link>
            <Link href="/admin/events">
              <CommandButton size="sm" variant="outline">
                Events Admin
              </CommandButton>
            </Link>
            <Link href="/admin/announcements">
              <CommandButton size="sm" variant="outline">
                Transmissions Admin
              </CommandButton>
            </Link>
            <Link href="/admin/faction-requests">
              <CommandButton size="sm" variant="outline">
                Faction Requests
              </CommandButton>
            </Link>
          </div>
        </TerminalPanel>
      ) : null}

      {data.isOwner ? (
        <TerminalPanel title="archivist.command" className={`mb-8 ${styles.ownerPanel}`}>
          <p className="mb-3 font-mono text-xs text-muted-foreground">
            Archivist command layer — sovereign oversight of the Chthonic Uprising.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/factions/command">
              <CommandButton size="sm">Chthonic Command</CommandButton>
            </Link>
            <Link href="/admin/archivist">
              <CommandButton size="sm" variant="outline">
                Archivist Console
              </CommandButton>
            </Link>
            <Link href="/admin/launch">
              <CommandButton size="sm" variant="outline">
                Invite Management
              </CommandButton>
            </Link>
          </div>
        </TerminalPanel>
      ) : null}

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Daily Arcane Signal</p>
        <div className={styles.signalPanel}>
          <p className={styles.signalLead}>The signal arrives warped, but readable.</p>
          <p className={styles.signalBody}>{data.dailySignal}</p>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Next Best Actions</p>
        <h2 className={styles.sectionHeading}>The Underwatch suggests this path first.</h2>
        <div className={styles.grid2}>
          {data.nextActions.map((action) => (
            <article key={action.id} className={styles.card}>
              <h3 className={styles.cardTitle}>{action.title}</h3>
              <p className={styles.cardCopy}>{action.description}</p>
              <Link href={action.href}>
                <CommandButton size="sm">{action.cta}</CommandButton>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Field Ledger</p>
        <TerminalPanel title="mission.active">
          {data.activeMissions.length ? (
            <>
              {data.activeMissions.map((p) => (
                <Link
                  key={p.id}
                  href={`/mmo/missions/${p.quest.slug}`}
                  className={styles.listLink}
                >
                  {p.quest.title} · {p.status}
                </Link>
              ))}
              <Link href="/mmo/missions" className="mt-4 inline-block">
                <CommandButton size="sm" variant="outline">
                  Mission Board
                </CommandButton>
              </Link>
            </>
          ) : (
            <p className={styles.emptyCopy}>
              No active field orders. The Underwatch waits for your next signal.
            </p>
          )}
        </TerminalPanel>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Coming Signals</p>
        <TerminalPanel title="event.upcoming">
          {data.upcomingEvents.length ? (
            <>
              <p className="mb-3 text-sm text-muted-foreground">
                The next bell has been marked on the river wall.
              </p>
              {data.upcomingEvents.map((ev) => (
                <div key={ev.id} className="border-b border-border/30 py-2 font-mono text-xs last:border-0">
                  <Link href="/events" className="text-primary hover:underline">
                    {ev.title}
                  </Link>
                  <span className="ml-2 text-muted-foreground">{ev.startsAt.toLocaleString()}</span>
                </div>
              ))}
              <Link href="/events" className="mt-4 inline-block">
                <CommandButton size="sm" variant="outline">
                  View Calendar
                </CommandButton>
              </Link>
            </>
          ) : (
            <p className={styles.emptyCopy}>
              No scheduled gatherings. The river is quiet, but not empty.
            </p>
          )}
        </TerminalPanel>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Dossier and Relic Zone</p>
        <div className="hw-dashboard-grid">
          <DashboardCard title="Character Dossier" description="Callsign, title, faction mark, badges, and history." icon={<span>◈</span>}>
            <Link href="/profile/dossier">
              <CommandButton size="sm">Open Dossier</CommandButton>
            </Link>
          </DashboardCard>
          <DashboardCard title="Avatar Builder" description="Forge your underworld silhouette with modular layers." icon={<span>◎</span>}>
            <Link href="/profile/avatar">
              <CommandButton size="sm">Update Avatar</CommandButton>
            </Link>
          </DashboardCard>
          <DashboardCard title="Profile World" description="Build your old-web corner of the underworld." icon={<span>▣</span>}>
            <Link href={context.character ? `/profile/world/${encodeURIComponent(context.character.callsign)}` : "/profile/world"}>
              <CommandButton size="sm">Visit Profile World</CommandButton>
            </Link>
          </DashboardCard>
          <DashboardCard title="Badge Case" description="Curate the marks you carry publicly." icon={<span>◆</span>}>
            <Link href="/profile/badges">
              <CommandButton size="sm">View Badge Case</CommandButton>
            </Link>
          </DashboardCard>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Arcane Tools</p>
        <p className={styles.sectionCopy}>Tools for identity, signal, archive, and community craft.</p>
        <div className={`${styles.grid2} mt-4`}>
          {ARCANE_TOOLS.map((tool) => (
            <Link key={tool.title} href={tool.href} className={styles.card}>
              <h3 className={styles.loreLabel}>{tool.title}</h3>
              <p className={styles.plainExplain}>{tool.copy}</p>
              <span className={styles.cardMeta}>Open tool</span>
            </Link>
          ))}
        </div>
        <Link href="/arcane-tools" className="mt-4 inline-block">
          <CommandButton size="sm" variant="outline">
            Open Arcane Tools Hub
          </CommandButton>
        </Link>
      </section>

      {data.communitySignals.length ? (
        <section className={styles.section}>
          <p className={styles.sectionTitle}>Underwatch Activity</p>
          <p className={styles.sectionCopy}>Signals from the commons. Nothing here requires secrets.</p>
          <TerminalPanel title="community.signal" className="mt-4">
            {data.communitySignals.map((signal) => (
              <Link key={signal.id} href={signal.href} className={styles.listLink}>
                {signal.title}
                {signal.meta ? <span className="ml-2 text-muted-foreground">· {signal.meta}</span> : null}
              </Link>
            ))}
            <Link href="/community" className="mt-4 inline-block">
              <CommandButton size="sm" variant="outline">
                Visit Community
              </CommandButton>
            </Link>
          </TerminalPanel>
        </section>
      ) : null}

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Faction Signal</p>
        <TerminalPanel title="faction.signal">
          {context.character?.factionName ? (
            <>
              <p className="font-mono text-sm text-primary">{context.character.factionName}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Active orders: {context.activeMissionCount} · Marks: {context.badgeCount}
              </p>
              <Link href={`/mmo/factions/${context.character.factionSlug ?? ""}`} className="mt-4 inline-block">
                <CommandButton size="sm" variant="outline">
                  View Faction
                </CommandButton>
              </Link>
            </>
          ) : (
            <>
              <p className={styles.emptyCopy}>No primary cell selected. The five gates remain open.</p>
              <Link href="/mmo/factions" className="mt-4 inline-block">
                <CommandButton size="sm">Review the Five Cells</CommandButton>
              </Link>
            </>
          )}
        </TerminalPanel>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Marks Earned</p>
        <TerminalPanel title="badge.snapshot">
          {context.badgeCount > 0 ? (
            <>
              <p className="font-mono text-sm">
                {context.badgeCount} mark{context.badgeCount !== 1 ? "s" : ""} earned
                {data.recentBadge ? ` · Latest: ${data.recentBadge.name}` : ""}
              </p>
              <Link href="/profile/badges" className="mt-4 inline-block">
                <CommandButton size="sm" variant="outline">
                  View Badge Case
                </CommandButton>
              </Link>
            </>
          ) : (
            <p className={styles.emptyCopy}>No marks yet. Every first signal leaves a scar of light.</p>
          )}
        </TerminalPanel>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Archive / Cipher / Signal Feed</p>
        <div className={styles.grid2}>
          {SIGNAL_FEED.map((item) => (
            <Link key={item.title} href={item.href} className={styles.card}>
              <h3 className={styles.loreLabel}>{item.title}</h3>
              <p className={styles.plainExplain}>{item.copy}</p>
            </Link>
          ))}
        </div>
      </section>

      {data.transmissions[0] ? (
        <section className={styles.section}>
          <TerminalPanel title="transmission.latest">
            <p className="font-mono text-sm text-primary">
              {data.transmissions[0].pinned ? "📌 " : ""}
              {data.transmissions[0].title}
            </p>
            <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{data.transmissions[0].body}</p>
            <Link href="/dashboard/transmissions" className="mt-4 inline-block">
              <CommandButton size="sm" variant="outline">
                Read Transmissions
              </CommandButton>
            </Link>
          </TerminalPanel>
        </section>
      ) : null}

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Keep the Watch Burning</p>
        <p className={styles.sectionCopy}>
          The Underwatch survives because people keep adding light to the tunnel.
        </p>
        <div className={`${styles.grid2} mt-4`}>
          {[
            { title: "Volunteer Board", href: "/community/volunteer" },
            { title: "Community Builder", href: "/community/public-works" },
            { title: "Net Neighbors", href: "/net-neighbors" },
            { title: "Support", href: "/support" },
          ].map((item) => (
            <Link key={item.title} href={item.href} className={styles.card}>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <span className={styles.cardMeta}>Contributor pathway</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
