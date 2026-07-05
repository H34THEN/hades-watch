import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { PlayPromptCard } from "@/components/mmo/PlayPromptCard";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import { getPromptsByFunction } from "@/lib/queries/expanded-play";
import { getSessionUser, isApprovedUser, requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Forum Quests // Relay Threads",
  description:
    "Safe community objectives for welcoming operatives, sharing lore, quote-replying constructively, and keeping the Underwatch alive.",
};

export default async function ForumQuestsPage() {
  await requireAuth();
  const user = await getSessionUser();
  const quests = await getPromptsByFunction("forum-quests", { userId: user?.id });

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <h1 className={styles.heroTitle}>FORUM QUESTS // RELAY THREADS</h1>
      <p className={styles.heroSubtitle}>
        Safe community objectives for welcoming operatives, sharing lore, quote-replying
        constructively, documenting resources, and keeping the Underwatch alive.
      </p>
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/community/forums" className="font-mono text-xs text-primary hover:underline">
          ← Forums
        </Link>
        <Link href="/mmo/field-log" className="font-mono text-xs text-primary hover:underline">
          Field Log →
        </Link>
      </div>

      {(!user || !isApprovedUser(user)) && (
        <TerminalPanel title="clearance.pending" className="mb-6" status="warning">
          <p className="font-mono text-sm text-muted-foreground">
            Some review-required quests open after operative approval. Participation markers remain
            available.
          </p>
        </TerminalPanel>
      )}

      <div className={styles.grid}>
        {quests.map((quest) => (
          <PlayPromptCard
            key={quest.id}
            prompt={quest}
            showForm
            returnHref="/community/forums/quests"
          />
        ))}
      </div>

      <p className={styles.safetyNote}>
        Echo quests trigger automatically when you quote-reply constructively in the forum relay — one
        eligible echo reward per week, review required. No spam rewards, pile-ons, or private proof in
        public Field Logs.
      </p>
    </PageShell>
  );
}
