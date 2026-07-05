import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CommunityNav } from "@/components/community/CommunityNav";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { CommandButton } from "@/components/terminal/CommandButton";
import { VolunteerListingResponseForm } from "@/components/volunteer/VolunteerListingResponseForm";
import styles from "@/components/mmo/expanded-play.module.css";
import {
  VOLUNTEER_LISTING_CATEGORIES,
  VOLUNTEER_LISTING_TYPE_LABELS,
  VOLUNTEER_LOCATION_LABELS,
  VOLUNTEER_PRIVACY_COPY,
  VOLUNTEER_URGENCY_LABELS,
} from "@/lib/volunteer/constants";
import {
  acceptListingResponseFormAction,
  closeListingFormAction,
} from "@/lib/actions/volunteer-board";
import { getVolunteerListingBySlug, volunteerDisplayName } from "@/lib/queries/volunteer-board";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ listingSlug: string }>;
}) {
  const { listingSlug } = await params;
  const listing = await getVolunteerListingBySlug(listingSlug);
  if (!listing) notFound();

  const user = await getSessionUser();
  const approved = user ? isApprovedUser(user) : false;
  const isOwner = user?.id === listing.creatorUserId;
  const isPublic =
    listing.reviewStatus === "APPROVED" &&
    ["ACTIVE", "MATCHED", "IN_PROGRESS"].includes(listing.status);

  if (!isPublic && !isOwner) notFound();

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <CommunityNav active="/community/volunteer" />
      <Link href="/community/volunteer" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← Volunteer Board
      </Link>

      <TerminalPanel title={`listing.${listing.slug}`}>
        <div className={styles.cardHeader}>
          <span className={styles.tag}>{VOLUNTEER_LISTING_TYPE_LABELS[listing.listingType]}</span>
          <span className={styles.tag}>{listing.status.replace(/_/g, " ")}</span>
          <span className={styles.tag}>Privacy shield</span>
        </div>
        <h1 className={`${styles.heroTitle} mt-4 text-xl`}>{listing.title}</h1>
        <div className={`${styles.metaRow} mt-3`}>
          <span className={styles.tag}>{VOLUNTEER_LISTING_CATEGORIES[listing.category]}</span>
          <span className={styles.tag}>{VOLUNTEER_LOCATION_LABELS[listing.locationMode]}</span>
          {listing.timeEstimate && <span className={styles.tag}>{listing.timeEstimate}</span>}
          {listing.urgencyLevel && (
            <span className={styles.tag}>{VOLUNTEER_URGENCY_LABELS[listing.urgencyLevel]}</span>
          )}
        </div>

        <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{listing.description}</p>
        {listing.skills && (
          <p className="mt-3 font-mono text-xs text-muted-foreground">Skills: {listing.skills}</p>
        )}
        {listing.boundaries && (
          <p className="mt-2 font-mono text-xs text-amber-500/90">Boundaries: {listing.boundaries}</p>
        )}
        <p className="mt-4 font-mono text-[10px] text-muted-foreground">
          Steward display: {volunteerDisplayName(listing.creator)} · Contact via platform relay only
        </p>
        <p className="mt-2 font-mono text-[10px] text-muted-foreground">{VOLUNTEER_PRIVACY_COPY}</p>

        {!isOwner && isPublic && listing.contactMode !== "NO_CONTACT" && (
          <VolunteerListingResponseForm listingSlug={listing.slug} disabled={!approved} />
        )}

        {isOwner && (
          <div className="mt-6 space-y-4 border-t border-border/40 pt-4">
            <h2 className="font-mono text-xs uppercase text-primary">Owner actions</h2>
            <form action={closeListingFormAction}>
              <input type="hidden" name="listingSlug" value={listing.slug} />
              <CommandButton type="submit" size="sm" variant="outline">
                Close Listing
              </CommandButton>
            </form>
            {listing.responses.length > 0 && (
              <ul className="space-y-3">
                {listing.responses.map((r) => (
                  <li key={r.id} className="rounded border border-border/40 p-3">
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {volunteerDisplayName(r.user)} · {r.status}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm">{r.message}</p>
                    {r.status === "PENDING" && (
                      <form action={acceptListingResponseFormAction} className="mt-3">
                        <input type="hidden" name="responseId" value={r.id} />
                        <CommandButton type="submit" size="sm">
                          Accept & Open Relay
                        </CommandButton>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </TerminalPanel>
    </PageShell>
  );
}
