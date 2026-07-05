import Link from "next/link";
import type { VolunteerListingCategory } from "@/generated/prisma/client";
import { PageShell } from "@/components/layout/PageShell";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { VolunteerListingCard, type BoardCard } from "@/components/volunteer/VolunteerListingCard";
import { CommunityNav } from "@/components/community/CommunityNav";
import styles from "@/components/mmo/expanded-play.module.css";
import { VOLUNTEER_LANES } from "@/lib/community/constants";
import {
  VOLUNTEER_CRISIS_COPY,
  VOLUNTEER_PRIVACY_COPY,
  type VolunteerBoardFilter,
} from "@/lib/volunteer/constants";
import {
  getVolunteerBoardListings,
  getVolunteerOpportunitiesForBoard,
} from "@/lib/queries/volunteer-board";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Volunteer Board // Help Exchange",
  description:
    "Offer skills, request assistance, join safe community work, and coordinate through privacy-aware signal threads.",
};

function buildHref(filter: VolunteerBoardFilter, q?: string) {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("filter", filter);
  if (q?.trim()) params.set("q", q.trim());
  const qs = params.toString();
  return qs ? `/community/volunteer?${qs}` : "/community/volunteer";
}

export default async function VolunteerBoardPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string; category?: string }>;
}) {
  const user = await getSessionUser();
  const approved = user ? isApprovedUser(user) : false;
  const { filter: rawFilter, q, category } = await searchParams;
  const filter: VolunteerBoardFilter =
    rawFilter === "offer" || rawFilter === "request" || rawFilter === "opportunity"
      ? rawFilter
      : "all";

  const listingTypes =
    filter === "offer"
      ? (["OFFER"] as const)
      : filter === "request"
        ? (["REQUEST"] as const)
        : filter === "opportunity"
          ? ([] as const)
          : undefined;

  const [listings, opportunities] = await Promise.all([
    filter === "opportunity"
      ? Promise.resolve([])
      : getVolunteerBoardListings({
          types: listingTypes?.length ? [...listingTypes] : undefined,
          search: q?.trim() || undefined,
          category: category as VolunteerListingCategory | undefined,
        }),
    filter === "offer" || filter === "request"
      ? Promise.resolve([])
      : getVolunteerOpportunitiesForBoard(),
  ]);

  const cards: BoardCard[] = [
    ...listings.map((l) => ({
      kind: "listing" as const,
      id: l.id,
      slug: l.slug,
      title: l.title,
      description: l.description,
      listingType: l.listingType,
      category: l.category,
      locationMode: l.locationMode,
      timeEstimate: l.timeEstimate,
      status: l.status,
      responseCount: l._count.responses,
      urgencyLevel: l.urgencyLevel,
    })),
    ...opportunities.map((o) => ({
      kind: "opportunity" as const,
      id: o.id,
      slug: o.slug,
      title: o.title,
      description: o.description,
      laneLabel: VOLUNTEER_LANES[o.lane],
      difficulty: o.difficulty,
      estimatedTime: o.estimatedTime,
      status: o.status,
      responseCount: o._count.responses,
    })),
    {
      kind: "link" as const,
      id: "public-works",
      title: "Public Works Board",
      description: "Small tasks that repair, document, and improve Hades Watch commons.",
      href: "/community/public-works",
      tag: "Public Works Link",
    },
    {
      kind: "link" as const,
      id: "guild-projects",
      title: "Guild Projects",
      description: "Cooperative cell work on archive shelves, salons, and Net Neighbor rings.",
      href: "/community/guilds/projects",
      tag: "Guild Support Link",
    },
  ];

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <CommunityNav active="/community/volunteer" />
      <h1 className={styles.heroTitle}>VOLUNTEER BOARD // HELP EXCHANGE</h1>
      <p className={styles.heroSubtitle}>
        Offer skills, request assistance, join safe community work, and coordinate through
        privacy-aware signal threads.
      </p>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/community/volunteer/offer" className="rounded-lg border border-primary/30 p-4 hover:border-primary/60">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">Offer Work</p>
          <p className="mt-1 text-sm text-muted-foreground">Send a help signal with skills you can share.</p>
        </Link>
        <Link href="/community/volunteer/request" className="rounded-lg border border-primary/30 p-4 hover:border-primary/60">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">Request Assistance</p>
          <p className="mt-1 text-sm text-muted-foreground">Raise a safe signal without exposing private details.</p>
        </Link>
        <Link href="/community/volunteer/my-signals" className="rounded-lg border border-border/60 p-4 hover:border-primary/40">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">My Signals</p>
          <p className="mt-1 text-sm text-muted-foreground">Your offers, requests, and responses.</p>
        </Link>
        <Link href="/community/volunteer/messages" className="rounded-lg border border-border/60 p-4 hover:border-primary/40">
          <p className="font-mono text-xs tracking-widest text-primary uppercase">Open Messages</p>
          <p className="mt-1 text-sm text-muted-foreground">Privacy-safe signal threads after acceptance.</p>
        </Link>
      </div>

      <TerminalPanel title="volunteer.stats" className="mb-6">
        <div className="flex flex-wrap gap-4 font-mono text-xs text-muted-foreground">
          <span>{listings.length} user listing{listings.length !== 1 ? "s" : ""}</span>
          <span>{opportunities.length} steward opportunit{opportunities.length !== 1 ? "ies" : "y"}</span>
          <span>Privacy shield active</span>
        </div>
      </TerminalPanel>

      <form className="mb-6 flex flex-wrap gap-2" action="/community/volunteer" method="get">
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search listings..."
          className="min-w-[200px] flex-1 rounded-md border border-input bg-transparent px-3 py-2 font-mono text-sm"
        />
        <input type="hidden" name="filter" value={filter === "all" ? "" : filter} />
        <button type="submit" className="rounded-md border border-primary px-3 py-2 font-mono text-xs uppercase">
          Search
        </button>
      </form>

      <div className="mb-6 flex flex-wrap gap-2">
        {(["all", "offer", "request", "opportunity"] as VolunteerBoardFilter[]).map((f) => (
          <Link
            key={f}
            href={buildHref(f, q)}
            className={`rounded-md border px-3 py-1.5 font-mono text-xs uppercase ${
              filter === f ? "border-primary text-primary" : "border-border text-muted-foreground"
            }`}
          >
            {f === "all" ? "All" : f.replace("_", " ")}
          </Link>
        ))}
      </div>

      {cards.length === 0 ? (
        <TerminalPanel title="volunteer.empty">
          <p className="font-mono text-sm text-muted-foreground">
            No listings match this filter yet. Be the first to offer work or request assistance safely.
          </p>
        </TerminalPanel>
      ) : (
        <div className={styles.grid}>
          {cards.map((card) => (
            <VolunteerListingCard key={card.id} card={card} />
          ))}
        </div>
      )}

      <div className="mt-8 space-y-3">
        <p className={styles.safetyNote}>{VOLUNTEER_PRIVACY_COPY}</p>
        <p className="font-mono text-xs text-muted-foreground">{VOLUNTEER_CRISIS_COPY}</p>
        {!approved && (
          <p className="font-mono text-xs text-amber-500/80">
            Operative approval required to file offers, requests, and responses.
          </p>
        )}
      </div>
    </PageShell>
  );
}
