import Link from "next/link";
import styles from "@/components/mmo/expanded-play.module.css";
import {
  VOLUNTEER_LISTING_CATEGORIES,
  VOLUNTEER_LISTING_TYPE_LABELS,
  VOLUNTEER_LOCATION_LABELS,
  VOLUNTEER_URGENCY_LABELS,
} from "@/lib/volunteer/constants";
import type {
  VolunteerListingCategory,
  VolunteerListingType,
  VolunteerLocationMode,
  VolunteerUrgencyLevel,
} from "@/generated/prisma/client";

type BoardCard =
  | {
      kind: "listing";
      id: string;
      slug: string;
      title: string;
      description: string;
      listingType: VolunteerListingType;
      category: VolunteerListingCategory;
      locationMode: VolunteerLocationMode;
      timeEstimate?: string | null;
      status: string;
      responseCount: number;
      urgencyLevel?: VolunteerUrgencyLevel | null;
    }
  | {
      kind: "opportunity";
      id: string;
      slug: string;
      title: string;
      description: string;
      laneLabel: string;
      difficulty?: string | null;
      estimatedTime?: string | null;
      status: string;
      responseCount: number;
    }
  | {
      kind: "link";
      id: string;
      title: string;
      description: string;
      href: string;
      tag: string;
    };

interface VolunteerListingCardProps {
  card: BoardCard;
}

function statusClass(status: string): string {
  if (["ACTIVE", "OPEN"].includes(status)) return styles.tagState;
  if (["PENDING", "PENDING_REVIEW"].includes(status)) return styles.tag;
  return styles.tag;
}

export function VolunteerListingCard({ card }: VolunteerListingCardProps) {
  if (card.kind === "link") {
    return (
      <Link href={card.href} className={styles.cardLink}>
        <article className={`${styles.cardHeader} rounded-lg border border-border/60 p-4`}>
          <span className={styles.tag}>{card.tag}</span>
          <h3 className={`${styles.cardTitle} mt-2`}>{card.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{card.description}</p>
          <p className="mt-3 font-mono text-xs text-primary">Open →</p>
        </article>
      </Link>
    );
  }

  const href =
    card.kind === "listing"
      ? `/community/volunteer/listings/${card.slug}`
      : `/community/volunteer/opportunities/${card.slug}`;

  const typeLabel =
    card.kind === "listing"
      ? VOLUNTEER_LISTING_TYPE_LABELS[card.listingType]
      : "Volunteer Opportunity";

  return (
    <Link href={href} className={styles.cardLink}>
      <article className="rounded-lg border border-border/60 p-4 transition hover:border-primary/40">
        <div className={styles.cardHeader}>
          <span className={styles.tag}>{typeLabel}</span>
          <span className={`${styles.tag} ${statusClass(card.status)}`}>{card.status.replace(/_/g, " ")}</span>
        </div>
        <h3 className={`${styles.cardTitle} mt-3`}>{card.title}</h3>
        <div className={`${styles.metaRow} mt-2`}>
          {card.kind === "listing" ? (
            <>
              <span className={styles.tag}>{VOLUNTEER_LISTING_CATEGORIES[card.category]}</span>
              <span className={styles.tag}>{VOLUNTEER_LOCATION_LABELS[card.locationMode]}</span>
              {card.urgencyLevel && (
                <span className={styles.tag}>{VOLUNTEER_URGENCY_LABELS[card.urgencyLevel]}</span>
              )}
            </>
          ) : (
            <>
              <span className={styles.tag}>{card.laneLabel}</span>
              {card.difficulty && <span className={styles.tag}>{card.difficulty}</span>}
            </>
          )}
          {(card.kind === "listing" ? card.timeEstimate : card.estimatedTime) && (
            <span className={styles.tag}>
              {card.kind === "listing" ? card.timeEstimate : card.estimatedTime}
            </span>
          )}
        </div>
        <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{card.description}</p>
        <p className="mt-3 font-mono text-[10px] text-muted-foreground">
          {card.responseCount} response{card.responseCount !== 1 ? "s" : ""} · Privacy shield active
        </p>
      </article>
    </Link>
  );
}

export type { BoardCard };
