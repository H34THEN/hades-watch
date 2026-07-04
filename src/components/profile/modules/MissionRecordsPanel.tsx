"use client";

import Link from "next/link";
import type { ProfileWorldData } from "@/lib/queries/profile-world";
import type { MissionRecordsData } from "@/lib/profile/profile-module-data";
import {
  buildMissionRecordRows,
  getVerifiedMissionBadges,
  missionDetailHref,
  MISSION_RECORDS_DEFAULT_INTRO,
  MISSION_RECORDS_DEFAULT_TITLE,
  MISSION_RECORDS_STARTER_BODY,
  MISSION_RECORDS_STARTER_HEADLINE,
  type MissionRecordDisplayRow,
} from "@/lib/profile/mission-records";
import { ProfileMissionBadgeGrid } from "@/components/profile/ProfileMissionBadgeGrid";
import styles from "@/components/profile/mission-records.module.css";

interface MissionRecordsPanelProps {
  world: ProfileWorldData;
  data?: MissionRecordsData;
  title?: string;
  showEditLink?: boolean;
  isPublicView?: boolean;
}

function formatDate(date: Date | null): string | null {
  if (!date) return null;
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function MissionRow({
  row,
  displayMode,
  showDates,
}: {
  row: MissionRecordDisplayRow;
  displayMode: MissionRecordsData["displayMode"];
  showDates: boolean;
}) {
  if (row.isTemplate) {
    return (
      <li className={styles.missionRowTemplate}>
        <div className={styles.missionRowMain}>
          <span className={styles.missionRowTitle}>{row.title}</span>
          <span className={styles.missionRowMeta}>{`// ${row.statusLabel.toLowerCase()}`}</span>
        </div>
        <span className={styles.missionTemplateBadge}>Preview Template</span>
      </li>
    );
  }

  const dateLabel = showDates ? formatDate(row.completedAt) : null;

  return (
    <li className={styles.missionRowReal}>
      <div className={styles.missionRowMain}>
        <Link href={missionDetailHref(row.slug)} className={styles.missionRowTitle}>
          {row.title}
        </Link>
        {displayMode !== "compact" ? (
          <span className={styles.missionRowMeta}>{`// ${row.slug}`}</span>
        ) : null}
      </div>
      <div className={styles.missionRowAside}>
        {row.factionName && displayMode === "full" ? (
          <span className={styles.missionFactionMark}>{row.factionName}</span>
        ) : null}
        {dateLabel ? <span className={styles.missionDate}>{dateLabel}</span> : null}
        <span className={styles.missionStatusReal}>Completed</span>
      </div>
    </li>
  );
}

export function MissionRecordsPanel({
  world,
  data,
  title,
  showEditLink = false,
  isPublicView = false,
}: MissionRecordsPanelProps) {
  const panelTitle = title ?? data?.title ?? MISSION_RECORDS_DEFAULT_TITLE;
  const intro = data?.intro?.trim() || MISSION_RECORDS_DEFAULT_INTRO;
  const displayMode = data?.displayMode ?? "full";
  const showFactionMarks = data?.showFactionMarks !== false;
  const showRewards = data?.showRewards !== false;
  const showDates = data?.showDates !== false;

  const { rows, isStarter } = buildMissionRecordRows(world.dossier);
  const badges = showRewards ? getVerifiedMissionBadges(world.dossier) : [];

  const listClass =
    displayMode === "timeline"
      ? styles.missionListTimeline
      : displayMode === "compact"
        ? styles.missionListCompact
        : styles.missionListFull;

  return (
    <section className={styles.missionRecordsHud} aria-label={panelTitle}>
      <div className={styles.missionRecordsFrame}>
        <div className={styles.missionRecordsTopPlate}>{`${panelTitle} // Dead Index`}</div>
        <div className={styles.missionRecordsCornerTL} />
        <div className={styles.missionRecordsCornerBR} />
        <div className={styles.missionRecordsBody}>
          <p className={styles.missionRecordsIntro}>{intro}</p>

          {isStarter ? (
            <>
              <p className={styles.missionStarterHeadline}>{MISSION_RECORDS_STARTER_HEADLINE}</p>
              <p className={styles.missionStarterBody}>{MISSION_RECORDS_STARTER_BODY}</p>
              {!isPublicView ? (
                <p className={styles.missionTemplateNote}>Example Layout — no completed missions yet</p>
              ) : null}
            </>
          ) : null}

          <ul className={listClass}>
            {rows.map((row) => (
              <MissionRow
                key={row.isTemplate ? row.title : row.slug}
                row={row}
                displayMode={displayMode}
                showDates={showDates && !row.isTemplate}
              />
            ))}
          </ul>

          {showRewards && badges.length > 0 ? (
            <div className={styles.missionRewardsSection}>
              <ProfileMissionBadgeGrid badges={badges} />
            </div>
          ) : null}

          {showFactionMarks && world.dossier.faction && !isStarter ? (
            <p className={styles.missionFactionFooter}>
              Faction mark: {world.dossier.faction.name}
            </p>
          ) : null}

          <div className={styles.missionCtaRow}>
            <Link href="/mmo/missions" className={styles.missionCtaLink}>
              Open Missions →
            </Link>
            <Link href="/mmo/assignments" className={styles.missionCtaLink}>
              View Field Assignments →
            </Link>
          </div>

          {showEditLink ? (
            <Link href="/profile/relic-zone" className={styles.missionEditCta}>
              Edit Mission Records →
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
