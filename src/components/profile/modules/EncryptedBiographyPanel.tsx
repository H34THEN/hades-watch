"use client";

import Link from "next/link";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import type { ProfileWorldData } from "@/lib/queries/profile-world";
import type { EncryptedBiographyData } from "@/lib/profile/profile-module-data";
import { resolveBioDisplay } from "@/lib/profile/profile-module-data";
import {
  ENCRYPTED_BIO_DEFAULT_TITLE,
  ENCRYPTED_BIO_STARTER_PUBLIC,
} from "@/lib/profile/profile-module-templates";
import { ProfileModuleEmptyHint } from "@/components/profile/modules/ProfileModuleEmptyHint";
import styles from "@/components/profile/profile-pages.module.css";

interface EncryptedBiographyPanelProps {
  world: ProfileWorldData;
  data?: EncryptedBiographyData;
  title?: string;
  isPublicView?: boolean;
  showEditLink?: boolean;
}

export function EncryptedBiographyPanel({
  world,
  data,
  title,
  isPublicView = false,
  showEditLink = false,
}: EncryptedBiographyPanelProps) {
  const display = resolveBioDisplay(data, world, isPublicView);
  const panelTitle = title ?? data?.title ?? ENCRYPTED_BIO_DEFAULT_TITLE;
  const bodyText = display.isStarter ? ENCRYPTED_BIO_STARTER_PUBLIC : display.publicBio;

  return (
    <TerminalPanel title={panelTitle.toLowerCase().replace(/\s+/g, ".")}>
      <div className={styles.encryptedBioFrame}>
        <p className={styles.encryptedBioLine}>{display.encryptedLine}</p>
        <p className={styles.encryptedBioClearance}>
          Clearance: {display.clearanceLabel}
        </p>
        <p className={styles.encryptedBioBody}>{bodyText}</p>
        {display.isStarter ? <ProfileModuleEmptyHint showInPublic={isPublicView} /> : null}
        {data?.updatedAt ? (
          <p className={styles.moduleMeta}>
            Last updated: {new Date(data.updatedAt).toLocaleDateString()}
          </p>
        ) : null}
        {showEditLink ? (
          <Link href="/profile/relic-zone" className={styles.moduleEditCta}>
            Edit Encrypted Biography →
          </Link>
        ) : null}
      </div>
    </TerminalPanel>
  );
}
