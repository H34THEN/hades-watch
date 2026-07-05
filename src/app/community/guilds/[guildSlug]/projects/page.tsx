import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { GuildProjectSubmitForm } from "@/components/mmo/GuildProjectSubmitForm";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import { getPromptsByFunction } from "@/lib/queries/expanded-play";
import { getGuildBySlug } from "@/lib/queries/community";
import { getSessionUser, isApprovedUser, requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ guildSlug: string }>;
}) {
  const { guildSlug } = await params;
  const guild = await getGuildBySlug(guildSlug);
  return {
    title: guild ? `Guild Projects // ${guild.name}` : "Guild Projects",
  };
}

export default async function GuildProjectsPage({
  params,
}: {
  params: Promise<{ guildSlug: string }>;
}) {
  await requireAuth();
  const user = await getSessionUser();
  const { guildSlug } = await params;
  const [guild, projects] = await Promise.all([
    getGuildBySlug(guildSlug),
    getPromptsByFunction("guild-projects", { userId: user?.id, guildSlug }),
  ]);

  if (!guild) notFound();

  const membership = user ? guild.memberships.find((m) => m.userId === user.id) : undefined;
  const isMember = membership?.status === "APPROVED" || guild.founderId === user?.id;
  const approved = user ? isApprovedUser(user) : false;
  const canSubmit = approved && isMember;

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <Link
        href={`/community/guilds/${guildSlug}`}
        className="mb-4 inline-block font-mono text-xs text-primary hover:underline"
      >
        ← {guild.name}
      </Link>
      <h1 className={styles.heroTitle}>GUILD PROJECTS // CELL WORK</h1>
      <p className={styles.heroSubtitle}>
        Cooperative, noncompetitive objectives for archive shelves, zine walls, accessibility passes,
        forum salons, cipher circles, and Net Neighbor rings.
      </p>

      {!canSubmit && (
        <TerminalPanel title="membership.pending" className="mb-6" status="warning">
          <p className="font-mono text-sm text-muted-foreground">
            {approved
              ? "Join this guild to file cell work contributions. Templates are visible for planning."
              : "Operative approval and guild membership are required to submit contributions."}
          </p>
          <Link href={`/community/guilds/${guildSlug}`} className="mt-2 inline-block font-mono text-xs text-primary hover:underline">
            Open guild page →
          </Link>
        </TerminalPanel>
      )}

      <div className={styles.grid}>
        {projects.map((project) => (
          <TerminalPanel key={project.id} title={`project.${project.slug}`}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>{project.title}</h2>
              {project.userPending && <span className={styles.tag}>Review Pending</span>}
              {project.reviewRequired && <span className={styles.tag}>Review required</span>}
            </div>
            <div className={styles.metaRow}>
              {project.category && <span className={styles.tag}>{project.category}</span>}
              {project.proofStyle && <span className={styles.tag}>{project.proofStyle}</span>}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{project.prompt}</p>
            {project.rewardSummary && (
              <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                Reward pool: {project.rewardSummary}
              </p>
            )}
            {project.safetyNote && <p className={styles.safetyInline}>{project.safetyNote}</p>}
            {canSubmit && !project.userPending && (
              <GuildProjectSubmitForm
                guildSlug={guildSlug}
                projectSlug={project.slug}
                projectTitle={project.title}
              />
            )}
            {project.userPending && (
              <p className="mt-4 font-mono text-xs text-muted-foreground">
                Contribution awaiting Archivist review.
              </p>
            )}
          </TerminalPanel>
        ))}
      </div>
    </PageShell>
  );
}
