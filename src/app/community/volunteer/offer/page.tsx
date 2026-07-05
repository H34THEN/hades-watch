import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { VolunteerListingForm } from "@/components/volunteer/VolunteerListingForm";
import { CommunityNav } from "@/components/community/CommunityNav";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import { submitOfferWorkAction } from "@/lib/actions/volunteer-board";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Offer Work // Send a Help Signal" };

export default async function OfferWorkPage() {
  await requireAuth();

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <CommunityNav active="/community/volunteer" />
      <Link href="/community/volunteer" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← Volunteer Board
      </Link>
      <h1 className={styles.heroTitle}>OFFER WORK // SEND A HELP SIGNAL</h1>
      <p className={styles.heroSubtitle}>
        Offer safe skills, labor, or assistance without exposing private contact details.
      </p>
      <TerminalPanel title="offer.form">
        <VolunteerListingForm mode="offer" action={submitOfferWorkAction} />
      </TerminalPanel>
    </PageShell>
  );
}
