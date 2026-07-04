import Link from "next/link";
import { cn } from "@/lib/utils";
import { PageShell } from "@/components/layout/PageShell";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import { getPublicWorksTasks } from "@/lib/queries/expanded-play";
import { getSessionUser, requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Public Works Board // Build the Commons",
  description: "Small tasks that help repair, document, decorate, test, and improve Hades Watch.",
};

const TASK_TYPES = [
  "all",
  "bug",
  "accessibility",
  "documentation",
  "avatar_asset_need",
  "badge_asset_need",
  "lore_prompt",
  "forum_category",
  "ghost_in_tech_summary",
  "net_neighbor_button",
  "profile_theme",
  "mobile_qa",
  "safety_copy",
  "seed_data",
  "event_idea",
  "guild_support",
] as const;

const DIFFICULTIES = ["all", "beginner", "intermediate", "advanced"] as const;

function buildWorksHref(params: { type?: string; difficulty?: string; q?: string }) {
  const search = new URLSearchParams();
  if (params.type && params.type !== "all") search.set("type", params.type);
  if (params.difficulty && params.difficulty !== "all") search.set("difficulty", params.difficulty);
  if (params.q?.trim()) search.set("q", params.q.trim());
  const qs = search.toString();
  return qs ? `/community/public-works?${qs}` : "/community/public-works";
}

export default async function PublicWorksPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; difficulty?: string; q?: string }>;
}) {
  await requireAuth();
  const user = await getSessionUser();
  const { type, difficulty, q } = await searchParams;
  const filterType = type && type !== "all" ? type : undefined;
  const filterDifficulty = difficulty && difficulty !== "all" ? difficulty : undefined;
  const tasks = await getPublicWorksTasks({
    taskType: filterType,
    difficulty: filterDifficulty,
    search: q?.trim() || undefined,
    userId: user?.id,
  });

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <h1 className={styles.heroTitle}>PUBLIC WORKS BOARD // BUILD THE COMMONS</h1>
      <p className={styles.heroSubtitle}>
        Small tasks that help repair, document, decorate, test, and improve Hades Watch.
      </p>
      <Link href="/community" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← Community
      </Link>

      <form action="/community/public-works" method="get" className="mb-4 flex flex-wrap gap-2">
        {filterType ? <input type="hidden" name="type" value={filterType} /> : null}
        {filterDifficulty ? <input type="hidden" name="difficulty" value={filterDifficulty} /> : null}
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search tasks..."
          className="min-w-[min(100%,240px)] flex-1 rounded border border-border/60 bg-background px-3 py-2 font-mono text-sm"
          aria-label="Search public works tasks"
        />
        <button
          type="submit"
          className="rounded border border-primary/40 px-3 py-2 font-mono text-xs tracking-wider text-primary uppercase"
        >
          Search
        </button>
      </form>

      <nav className={styles.filterRow} aria-label="Filter by task type">
        {TASK_TYPES.map((t) => (
          <Link
            key={t}
            href={buildWorksHref({ type: t, difficulty: filterDifficulty ?? "all", q })}
            className={cn(styles.filterLink, (filterType ?? "all") === t && styles.filterActive)}
          >
            {t.replace(/_/g, " ")}
          </Link>
        ))}
      </nav>

      <nav className={`${styles.filterRow} mt-2`} aria-label="Filter by difficulty">
        {DIFFICULTIES.map((d) => (
          <Link
            key={d}
            href={buildWorksHref({ type: filterType ?? "all", difficulty: d, q })}
            className={cn(styles.filterLink, (filterDifficulty ?? "all") === d && styles.filterActive)}
          >
            {d}
          </Link>
        ))}
      </nav>

      <div className={styles.grid}>
        {tasks.map((task) => (
          <Link key={task.id} href={`/community/public-works/${task.slug}`} className={styles.cardLink}>
            <TerminalPanel title={`pw.${task.slug}`}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>{task.title}</h2>
                {task.userCompleted && <span className={`${styles.tag} ${styles.tagState}`}>Completed</span>}
                {task.userPending && <span className={styles.tag}>Review Pending</span>}
              </div>
              <div className={styles.metaRow}>
                <span className={styles.tag}>{task.taskType.replace(/_/g, " ")}</span>
                <span className={styles.tag}>{task.difficulty}</span>
                {task.estimatedTime && <span className={styles.tag}>{task.estimatedTime}</span>}
                {task.reviewRequired && <span className={styles.tag}>Review needed</span>}
              </div>
              <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{task.description}</p>
              {task.rewardSummary && (
                <p className="mt-2 font-mono text-[10px] text-muted-foreground">{task.rewardSummary}</p>
              )}
            </TerminalPanel>
          </Link>
        ))}
      </div>

      {tasks.length === 0 ? (
        <p className="mt-6 font-mono text-sm text-muted-foreground">No tasks match this filter.</p>
      ) : null}

      <p className={styles.safetyNote}>
        Security issues: use private admin-safe channels. No credentials, secrets, or exploit details
        in public submissions.
      </p>
    </PageShell>
  );
}
