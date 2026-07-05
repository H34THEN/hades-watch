import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CommunityNav } from "@/components/community/CommunityNav";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import { getVolunteerMessageThreadsForUser, volunteerDisplayName } from "@/lib/queries/volunteer-board";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages // Safe Contact Relay" };

export default async function VolunteerMessagesPage() {
  const user = await requireAuth();
  const threads = await getVolunteerMessageThreadsForUser(user.id);

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <CommunityNav active="/community/volunteer" />
      <Link href="/community/volunteer" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← Volunteer Board
      </Link>
      <h1 className={styles.heroTitle}>SIGNAL THREADS // SAFE CONTACT RELAY</h1>
      <p className={styles.heroSubtitle}>
        On-platform message threads for accepted volunteer connections. No phone or email required.
      </p>

      <TerminalPanel title="messages.inbox">
        {threads.length === 0 ? (
          <p className="font-mono text-sm text-muted-foreground">
            No message threads yet. Threads open when a listing owner accepts a response.
          </p>
        ) : (
          <ul className="space-y-3">
            {threads.map((t) => {
              const other =
                t.ownerUserId === user.id ? t.participant : t.owner;
              const preview = t.messages[0]?.body;
              return (
                <li key={t.id}>
                  <Link
                    href={`/community/volunteer/messages/${t.id}`}
                    className="block rounded-lg border border-border/60 p-4 hover:border-primary/40"
                  >
                    <p className="font-mono text-sm text-primary">{t.listing.title}</p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      with {volunteerDisplayName(other)} · {t.status}
                    </p>
                    {preview && (
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{preview}</p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </TerminalPanel>
    </PageShell>
  );
}
