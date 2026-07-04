"use client";

import Link from "next/link";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { NetNeighborButton } from "@/components/net-neighbors/NetNeighborButton";
import type { NetNeighborPublicCard } from "@/lib/queries/net-neighbors";
import type { ProfileWorldData } from "@/lib/queries/profile-world";
import type { NetNeighborLinksData } from "@/lib/profile/profile-module-data";
import { resolveNetNeighborEntries } from "@/lib/profile/profile-module-data";
import {
  NET_NEIGHBOR_DEFAULT_TITLE,
  NET_NEIGHBOR_STARTER_BODY,
} from "@/lib/profile/profile-module-templates";
import { ProfileModuleEmptyHint } from "@/components/profile/modules/ProfileModuleEmptyHint";
import styles from "@/components/profile/profile-pages.module.css";

interface NetNeighborLinksPanelProps {
  world: ProfileWorldData;
  data?: NetNeighborLinksData;
  resolvedNeighbors: NetNeighborPublicCard[];
  title?: string;
  isPublicView?: boolean;
  showEditLink?: boolean;
}

export function NetNeighborLinksPanel({
  world,
  data,
  resolvedNeighbors,
  title,
  isPublicView = false,
  showEditLink = false,
}: NetNeighborLinksPanelProps) {
  const { neighbors, isStarter } = resolveNetNeighborEntries(data, resolvedNeighbors, world);
  const displayMode = data?.displayMode ?? "button-wall";
  const panelTitle = title ?? NET_NEIGHBOR_DEFAULT_TITLE;
  const hasLegacy =
    world.profileButtons.length > 0 || world.links.length > 0;

  const layoutClass =
    displayMode === "list"
      ? styles.netNeighborList
      : displayMode === "banner-stack"
        ? styles.netNeighborBannerStack
        : displayMode === "chips"
          ? styles.netNeighborChips
          : styles.netNeighborButtonWall;

  return (
    <TerminalPanel title={panelTitle.toLowerCase().replace(/\s+/g, ".")}>
      {isStarter && !hasLegacy ? (
        <>
          <p className={styles.moduleStarterBody}>{NET_NEIGHBOR_STARTER_BODY}</p>
          <Link href="/net-neighbors" className={styles.netNeighborPlaceholderBtn}>
            [ ADD A NET NEIGHBOR ]
          </Link>
          <ProfileModuleEmptyHint showInPublic={isPublicView} />
        </>
      ) : (
        <div className={layoutClass}>
          {neighbors.map((n) => (
            <NetNeighborButton
              key={n.id}
              title={n.title}
              href={n.url}
              neighborId={n.id}
              bannerPath={n.bannerPath}
              bannerUrl={n.bannerUrl}
              bannerText={n.bannerText}
              bannerStyle={n.bannerStyle}
              zoom={displayMode === "button-wall" ? 2 : 1.5}
            />
          ))}
          {hasLegacy ? (
            <>
              {world.profileButtons.map((btn) => (
                <a
                  key={`${btn.label}-${btn.url}`}
                  href={btn.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow ugc"
                  className={styles.legacyLinkButton}
                >
                  {btn.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={btn.imageUrl} alt="" width={88} height={31} className="mb-1 block" />
                  ) : null}
                  {btn.label}
                </a>
              ))}
              {world.links.map((link) => (
                <a
                  key={`${link.label}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow ugc"
                  className={styles.moduleInlineLink}
                >
                  {link.label} →
                </a>
              ))}
            </>
          ) : null}
        </div>
      )}

      <p className={styles.moduleSafetyFooter}>
        External links open in a new tab with safe attributes. Manual link submission relay pending
        review — select approved Net Neighbors in the Relic Zone editor.
      </p>

      <div className={styles.moduleLinkRow}>
        <Link href="/net-neighbors" className={styles.moduleInlineLink}>
          Net Neighbors Hub →
        </Link>
      </div>

      {showEditLink ? (
        <Link href="/profile/relic-zone" className={styles.moduleEditCta}>
          Edit Net Neighbor Links →
        </Link>
      ) : null}
    </TerminalPanel>
  );
}
