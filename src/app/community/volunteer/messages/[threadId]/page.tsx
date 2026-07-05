import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CommunityNav } from "@/components/community/CommunityNav";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { VolunteerMessageThreadView } from "@/components/volunteer/VolunteerMessageThreadView";
import styles from "@/components/mmo/expanded-play.module.css";
import {
  getVolunteerMessageThreadForUser,
  volunteerDisplayName,
} from "@/lib/queries/volunteer-board";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ threadId: string }>;
}) {
  const user = await requireAuth();
  const { threadId } = await params;
  const thread = await getVolunteerMessageThreadForUser(threadId, user.id);
  if (!thread) notFound();

  const other = thread.ownerUserId === user.id ? thread.participant : thread.owner;

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <CommunityNav active="/community/volunteer" />
      <Link href="/community/volunteer/messages" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← Messages
      </Link>
      <h1 className={styles.heroTitle}>SIGNAL THREAD</h1>
      <p className={styles.heroSubtitle}>
        {thread.listing.title} · with {volunteerDisplayName(other)}
      </p>
      <TerminalPanel title={`thread.${thread.id}`}>
        <VolunteerMessageThreadView
          threadId={thread.id}
          messages={thread.messages}
          currentUserId={user.id}
        />
      </TerminalPanel>
    </PageShell>
  );
}
