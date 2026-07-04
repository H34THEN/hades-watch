"use client";

import Link from "next/link";
import type { ProfileWorldData } from "@/lib/queries/profile-world";
import type { SignalSoundtrackData } from "@/lib/profile/profile-module-data";
import {
  hasActiveSoundtrack,
  SIGNAL_SOUNDTRACK_DEFAULT_INTRO,
  SIGNAL_SOUNDTRACK_DEFAULT_TITLE,
  SIGNAL_SOUNDTRACK_TEMPLATE_ROWS,
} from "@/lib/profile/signal-soundtrack";
import styles from "@/components/profile/mission-records.module.css";

interface SignalSoundtrackPanelProps {
  world: ProfileWorldData;
  data?: SignalSoundtrackData;
  title?: string;
  showEditLink?: boolean;
  isPublicView?: boolean;
}

export function SignalSoundtrackPanel({
  world,
  data,
  title,
  showEditLink = false,
  isPublicView = false,
}: SignalSoundtrackPanelProps) {
  const panelTitle = title ?? data?.title ?? SIGNAL_SOUNDTRACK_DEFAULT_TITLE;
  const intro = data?.intro?.trim() || SIGNAL_SOUNDTRACK_DEFAULT_INTRO;
  const embedUrl = world.spotifyEmbedUrl ?? world.dossier.spotify?.embedUrl ?? null;
  const canonicalUrl = world.dossier.spotify?.canonicalUrl ?? null;
  const hasTrack = hasActiveSoundtrack(embedUrl, world.dossier.spotify);

  return (
    <section className={styles.missionRecordsHud} aria-label={panelTitle}>
      <div className={styles.missionRecordsFrame}>
        <div className={styles.missionRecordsTopPlate}>{`${panelTitle} // Broadcast`}</div>
        <div className={styles.missionRecordsCornerTL} />
        <div className={styles.missionRecordsCornerBR} />
        <div className={styles.missionRecordsBody}>
          <p className={styles.missionRecordsIntro}>{intro}</p>

          {hasTrack ? (
            <>
              {canonicalUrl ? (
                <p className={styles.missionFactionFooter}>
                  <a
                    href={canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow ugc"
                    className={styles.missionCtaLink}
                  >
                    Open playlist on Spotify →
                  </a>
                </p>
              ) : null}
              <iframe
                title="Spotify playlist"
                src={embedUrl!}
                className="mt-3 h-80 w-full border border-border/40"
                loading="lazy"
                allow="encrypted-media"
              />
            </>
          ) : (
            <>
              <p className={styles.missionStarterHeadline}>SIGNAL PENDING</p>
              <p className={styles.missionStarterBody}>{SIGNAL_SOUNDTRACK_DEFAULT_INTRO}</p>
              {!isPublicView ? (
                <p className={styles.missionTemplateNote}>Preview Template — no soundtrack selected</p>
              ) : null}
              <ul className={styles.missionListCompact}>
                {SIGNAL_SOUNDTRACK_TEMPLATE_ROWS.map((row) => (
                  <li key={row.title} className={styles.missionRowTemplate}>
                    <div className={styles.missionRowMain}>
                      <span className={styles.missionRowTitle}>{row.title}</span>
                      <span className={styles.missionRowMeta}>{`// ${row.statusLabel.toLowerCase()}`}</span>
                    </div>
                    <span className={styles.missionTemplateBadge}>Not selected</span>
                  </li>
                ))}
              </ul>
              <div className={styles.missionCtaRow}>
                <Link href="/profile/edit" className={styles.missionCtaLink}>
                  Tune Soundtrack →
                </Link>
                <Link href="/signal-player" className={styles.missionCtaLink}>
                  Signal Player →
                </Link>
              </div>
            </>
          )}

          {showEditLink ? (
            <Link href="/profile/relic-zone" className={styles.missionEditCta}>
              Edit Signal Soundtrack →
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
