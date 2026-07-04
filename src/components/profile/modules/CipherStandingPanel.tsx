"use client";

import Link from "next/link";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { ProfileCipherBadgeGrid } from "@/components/profile/ProfileCipherBadgeGrid";
import type { ProfileWorldData } from "@/lib/queries/profile-world";
import type { CipherStandingData } from "@/lib/profile/profile-module-data";
import { buildCipherStandingDisplay } from "@/lib/profile/cipher-standing";
import {
  CIPHER_STANDING_DEFAULT_TITLE,
  CIPHER_STANDING_STARTER_BODY,
} from "@/lib/profile/profile-module-templates";
import { ProfileModuleEmptyHint } from "@/components/profile/modules/ProfileModuleEmptyHint";
import styles from "@/components/profile/profile-pages.module.css";

interface CipherStandingPanelProps {
  world: ProfileWorldData;
  data?: CipherStandingData;
  title?: string;
  isPublicView?: boolean;
  showEditLink?: boolean;
}

export function CipherStandingPanel({
  world,
  data,
  title,
  isPublicView = false,
  showEditLink = false,
}: CipherStandingPanelProps) {
  const standing = buildCipherStandingDisplay(world.dossier);
  const displayMode = data?.displayMode ?? "full";
  const hasBadges = world.dossier.cipherBadges.length > 0;
  const isStarter = standing.solvedSignals === 0 && !hasBadges && !data?.motto?.trim();
  const panelTitle = title ?? CIPHER_STANDING_DEFAULT_TITLE;

  if (displayMode === "badges") {
    return (
      <TerminalPanel title={panelTitle.toLowerCase().replace(/\s+/g, ".")}>
        {hasBadges ? (
          <ProfileCipherBadgeGrid badges={world.dossier.cipherBadges} />
        ) : (
          <>
            <p className={styles.moduleStarterBody}>{CIPHER_STANDING_STARTER_BODY}</p>
            <ProfileModuleEmptyHint showInPublic={isPublicView} />
          </>
        )}
        {showEditLink ? (
          <Link href="/profile/relic-zone" className={styles.moduleEditCta}>
            Edit Cipher Standing →
          </Link>
        ) : null}
      </TerminalPanel>
    );
  }

  return (
    <TerminalPanel title={panelTitle.toLowerCase().replace(/\s+/g, ".")}>
      {isStarter ? (
        <p className={styles.moduleStarterBody}>{CIPHER_STANDING_STARTER_BODY}</p>
      ) : null}
      {data?.motto ? (
        <blockquote className={styles.cipherMotto}>&ldquo;{data.motto}&rdquo;</blockquote>
      ) : null}

      <dl className={`${styles.cipherStandingGrid} ${displayMode === "compact" ? styles.cipherStandingCompact : ""}`}>
        <div>
          <dt>Relay Status</dt>
          <dd>{standing.relayStatus}</dd>
        </div>
        <div>
          <dt>Cipher Rank</dt>
          <dd>{standing.cipherRank}</dd>
        </div>
        <div>
          <dt>Solved Signals</dt>
          <dd>{standing.solvedSignals}</dd>
        </div>
        <div>
          <dt>Hint Policy</dt>
          <dd>{standing.hintPolicy}</dd>
        </div>
      </dl>

      {displayMode !== "compact" && hasBadges ? (
        <ProfileCipherBadgeGrid badges={world.dossier.cipherBadges} />
      ) : null}

      {displayMode !== "compact" ? (
        <p className={styles.moduleNextAction}>{standing.nextAction}</p>
      ) : null}

      <div className={styles.moduleLinkRow}>
        <Link href={standing.ciphersHref} className={styles.moduleInlineLink}>
          Ciphers →
        </Link>
        <Link href={standing.relayHref} className={styles.moduleInlineLink}>
          Oracular Relay →
        </Link>
      </div>

      {isStarter ? <ProfileModuleEmptyHint showInPublic={isPublicView} /> : null}

      {showEditLink ? (
        <Link href="/profile/relic-zone" className={styles.moduleEditCta}>
          Edit Cipher Standing →
        </Link>
      ) : null}
    </TerminalPanel>
  );
}
