import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { VolunteerListingForm } from "@/components/volunteer/VolunteerListingForm";
import { CommunityNav } from "@/components/community/CommunityNav";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import { submitRequestAssistanceAction } from "@/lib/actions/volunteer-board";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Request Assistance // Raise a Safe Signal" };

export default async function RequestAssistancePage() {
  await requireAuth();

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <CommunityNav active="/community/volunteer" />
      <Link href="/community/volunteer" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← Volunteer Board
      </Link>
      <h1 className={styles.heroTitle}>REQUEST ASSISTANCE // RAISE A SAFE SIGNAL</h1>
      <p className={styles.heroSubtitle}>
        Ask for assistance safely without exposing private or sensitive details.
      </p>
      <TerminalPanel title="request.form">
        <VolunteerListingForm mode="request" action={submitRequestAssistanceAction} />
      </TerminalPanel>
    </PageShell>
  );
}
