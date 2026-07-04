"use client";

import { useMemo, useState } from "react";
import type { ProfileWorldData } from "@/lib/queries/profile-world";
import type { NetNeighborPublicCard } from "@/lib/queries/net-neighbors";
import type { RelicBuildConfig } from "@/lib/profile/relic-config";
import { ProfileWorldRenderer } from "@/components/profile/ProfileWorldRenderer";
import styles from "@/components/profile/profile-pages.module.css";

interface RelicPreviewProps {
  world: ProfileWorldData;
  config: RelicBuildConfig;
  approvedNeighbors: NetNeighborPublicCard[];
}

function resolveNeighborsForPreview(
  config: RelicBuildConfig,
  approved: NetNeighborPublicCard[],
): NetNeighborPublicCard[] {
  const ids = config.moduleData?.netNeighborLinks?.entries?.map((e) => e.neighborId) ?? [];
  return ids
    .map((id) => approved.find((n) => n.id === id))
    .filter((n): n is NetNeighborPublicCard => !!n);
}

export function RelicPreview({ world, config, approvedNeighbors }: RelicPreviewProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const resolvedNetNeighbors = useMemo(
    () => resolveNeighborsForPreview(config, approvedNeighbors),
    [config, approvedNeighbors],
  );

  return (
    <div>
      <div className={styles.previewToolbar}>
        <button
          type="button"
          className={`${styles.previewToggle} ${viewport === "desktop" ? styles.previewToggleActive : ""}`}
          onClick={() => setViewport("desktop")}
        >
          Desktop
        </button>
        <button
          type="button"
          className={`${styles.previewToggle} ${viewport === "mobile" ? styles.previewToggleActive : ""}`}
          onClick={() => setViewport("mobile")}
        >
          Mobile
        </button>
      </div>
      <div
        className={`${styles.previewFrame} ${viewport === "mobile" ? styles.previewFrameMobile : styles.previewFrameDesktop}`}
      >
        <ProfileWorldRenderer
          world={world}
          relicConfig={config}
          resolvedNetNeighbors={resolvedNetNeighbors}
          showEditLinks={false}
          isPreview
        />
      </div>
    </div>
  );
}
