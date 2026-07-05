import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CommunityNav } from "@/components/community/CommunityNav";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/expanded-play.module.css";
import {
  VOLUNTEER_LISTING_CATEGORIES,
  VOLUNTEER_LISTING_TYPE_LABELS,
} from "@/lib/volunteer/constants";
import {
  getUserVolunteerListingResponses,
  getUserVolunteerListings,
} from "@/lib/queries/volunteer-board";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Signals // Volunteer Board" };

export default async function MySignalsPage() {
  const user = await requireAuth();
  const [listings, responses] = await Promise.all([
    getUserVolunteerListings(user.id),
    getUserVolunteerListingResponses(user.id),
  ]);

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <CommunityNav active="/community/volunteer" />
      <Link href="/community/volunteer" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← Volunteer Board
      </Link>
      <h1 className={styles.heroTitle}>MY SIGNALS // VOLUNTEER BOARD</h1>
      <p className={styles.heroSubtitle}>Your offers, requests, drafts, and responses.</p>

      <TerminalPanel title="my.listings" className="mb-6">
        {listings.length === 0 ? (
          <p className="font-mono text-sm text-muted-foreground">No listings filed yet.</p>
        ) : (
          <ul className="space-y-3">
            {listings.map((l) => (
              <li key={l.id} className="rounded-lg border border-border/60 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={styles.tag}>{VOLUNTEER_LISTING_TYPE_LABELS[l.listingType]}</span>
                  <span className={styles.tag}>{l.status.replace(/_/g, " ")}</span>
                  <span className={styles.tag}>{l.reviewStatus.replace(/_/g, " ")}</span>
                </div>
                <Link
                  href={`/community/volunteer/listings/${l.slug}`}
                  className="mt-2 block font-mono text-sm text-primary hover:underline"
                >
                  {l.title}
                </Link>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  {VOLUNTEER_LISTING_CATEGORIES[l.category]} · {l._count.responses} response
                  {l._count.responses !== 1 ? "s" : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </TerminalPanel>

      <TerminalPanel title="my.responses">
        {responses.length === 0 ? (
          <p className="font-mono text-sm text-muted-foreground">No responses sent yet.</p>
        ) : (
          <ul className="space-y-3">
            {responses.map((r) => (
              <li key={r.id} className="rounded-lg border border-border/60 p-4">
                <Link
                  href={`/community/volunteer/listings/${r.listing.slug}`}
                  className="font-mono text-sm text-primary hover:underline"
                >
                  {r.listing.title}
                </Link>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  {r.status} · {r.listing.listingType}
                </p>
              </li>
            ))}
          </ul>
        )}
      </TerminalPanel>
    </PageShell>
  );
}
