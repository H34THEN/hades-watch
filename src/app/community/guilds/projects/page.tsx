import Link from "next/link";
import { CommunityNav } from "@/components/community/CommunityNav";
import { CommunityShell } from "@/components/community/CommunityShell";
import { PlayPromptCard } from "@/components/mmo/PlayPromptCard";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import { getPromptsByFunction } from "@/lib/queries/expanded-play";
import { getSessionUser, requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Guild Projects // Cell Work Templates",
  description:
    "Cooperative guild project templates for archive shelves, zine walls, accessibility passes, and Net Neighbor rings.",
};

export default async function GuildProjectsDiscoveryPage() {
  await requireAuth();
  const user = await getSessionUser();
  const projects = await getPromptsByFunction("guild-projects", { userId: user?.id });

  return (
    <CommunityShell
      title="GUILD PROJECTS // CELL WORK"
      subtitle="Cooperative, noncompetitive objectives for archive shelves, zine walls, accessibility passes, forum salons, cipher circles, and Net Neighbor rings."
    >
      <CommunityNav active="/community/guilds" />
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/community/guilds" className="font-mono text-xs text-primary hover:underline">
          ← Guilds
        </Link>
        <Link href="/community/forums/quests" className="font-mono text-xs text-primary hover:underline">
          Forum Quests →
        </Link>
      </div>

      <TerminalPanel title="guild.projects.discovery" className="mb-6">
        <p className="font-mono text-sm text-muted-foreground">
          Templates below are available for planning. File contributions from your guild&apos;s
          projects page after joining a cell. No fake guild activity is seeded — submissions require
          membership and Archivist review.
        </p>
      </TerminalPanel>

      <div className={styles.grid}>
        {projects.map((project) => (
          <PlayPromptCard key={project.id} prompt={project} />
        ))}
      </div>

      <p className={`${styles.safetyNote} mt-6`}>
        Guild Projects reward cooperation, not competition. Choose a guild, then open its Projects tab
        to submit cell work.
      </p>
    </CommunityShell>
  );
}
