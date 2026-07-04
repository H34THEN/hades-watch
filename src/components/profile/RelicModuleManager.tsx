"use client";

import { useState } from "react";
import type { ProfileWorldData } from "@/lib/queries/profile-world";
import type { NetNeighborPublicCard } from "@/lib/queries/net-neighbors";
import type { RelicBuildConfig, RelicModuleConfig } from "@/lib/profile/relic-config";
import {
  defaultEncryptedBiographyData,
  defaultCipherStandingData,
  defaultNetNeighborLinksData,
  defaultMissionRecordsData,
} from "@/lib/profile/profile-module-templates";
import {
  getModuleContentStatus,
  type ModuleContentStatus,
  type RelicModuleData,
} from "@/lib/profile/profile-module-data";
import { EncryptedBiographyEditor } from "@/components/profile/relic-editors/EncryptedBiographyEditor";
import { CipherStandingEditor } from "@/components/profile/relic-editors/CipherStandingEditor";
import { NetNeighborLinksEditor } from "@/components/profile/relic-editors/NetNeighborLinksEditor";
import { MissionRecordsEditor } from "@/components/profile/relic-editors/MissionRecordsEditor";
import { SignalSoundtrackEditor } from "@/components/profile/relic-editors/SignalSoundtrackEditor";
import { defaultSignalSoundtrackData } from "@/lib/profile/signal-soundtrack";
import styles from "@/components/profile/profile-pages.module.css";

const MODULE_LABELS: Record<string, string> = {
  character_card: "Character Card",
  bio: "Encrypted Biography",
  badges: "Badge / Relic Display",
  faction: "Faction Display",
  missions: "Mission Records",
  ciphers: "Cipher Standing",
  links: "Net Neighbor Links",
  relic_iframe: "Legacy Relic Fragment",
  spotify: "Signal Soundtrack",
};

const MODULE_DESCRIPTIONS: Record<string, string> = {
  bio: "Semi-encrypted public biography panel for your Profile World.",
  ciphers: "Cipher progress, Oracular Relay standing, and puzzle identity.",
  links: "Approved old-web buttons and safe community links.",
  missions: "Completed field objectives under the Mirror Chamber — same column footprint.",
  spotify: "Spotify broadcast chamber under Mission Records in the Mirror column stack.",
};

const EDITABLE_MODULES = new Set(["bio", "ciphers", "links", "missions", "spotify"]);

const STATUS_LABELS: Record<ModuleContentStatus, string> = {
  hidden: "hidden",
  "visible-starter": "starter template",
  "visible-custom": "custom content",
  "needs-review": "needs review",
};

interface RelicModuleManagerProps {
  config: RelicBuildConfig;
  world: ProfileWorldData;
  approvedNeighbors: NetNeighborPublicCard[];
  onChange: (config: RelicBuildConfig) => void;
}

export function RelicModuleManager({
  config,
  world,
  approvedNeighbors,
  onChange,
}: RelicModuleManagerProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  function updateModules(modules: RelicModuleConfig[]) {
    onChange({ ...config, modules });
  }

  function updateModuleData(moduleData: RelicModuleData) {
    onChange({ ...config, moduleData });
  }

  function toggle(type: string) {
    updateModules(
      config.modules.map((m) => (m.type === type ? { ...m, visible: !m.visible } : m)),
    );
  }

  function updateTitle(type: string, title: string) {
    updateModules(
      config.modules.map((m) => (m.type === type ? { ...m, title: title || undefined } : m)),
    );
  }

  function resetModuleTemplate(type: string) {
    const moduleData = { ...config.moduleData };
    if (type === "bio") {
      moduleData.encryptedBiography = {
        ...defaultEncryptedBiographyData(),
        updatedAt: new Date().toISOString(),
      };
    } else if (type === "ciphers") {
      moduleData.cipherStanding = defaultCipherStandingData();
    } else if (type === "links") {
      moduleData.netNeighborLinks = defaultNetNeighborLinksData();
    } else if (type === "missions") {
      moduleData.missionRecords = defaultMissionRecordsData();
    } else if (type === "spotify") {
      moduleData.signalSoundtrack = defaultSignalSoundtrackData();
    }
    updateModuleData(moduleData);
  }

  const sorted = [...config.modules].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div>
      {sorted.map((mod) => {
        const status = EDITABLE_MODULES.has(mod.type)
          ? getModuleContentStatus(
              mod.type as "bio" | "ciphers" | "links" | "missions",
              mod.visible,
              config.moduleData,
              world,
            )
          : mod.visible
            ? "visible-custom"
            : "hidden";

        return (
          <div key={mod.type} className={styles.moduleCard}>
            <div className={styles.moduleRow}>
              <div className={styles.moduleRowMain}>
                <span className={styles.moduleName}>
                  {MODULE_LABELS[mod.type] ?? mod.type}
                </span>
                {MODULE_DESCRIPTIONS[mod.type] ? (
                  <span className={styles.moduleDesc}>{MODULE_DESCRIPTIONS[mod.type]}</span>
                ) : null}
                <span className={`${styles.moduleStatusChip} ${styles[`moduleStatus_${status.replace(/-/g, "_")}`]}`}>
                  {STATUS_LABELS[status]}
                </span>
              </div>
              <div className={styles.moduleRowControls}>
                <label className={styles.moduleSwitchLabel}>
                  <span className="sr-only">Show {MODULE_LABELS[mod.type]}</span>
                  <input
                    type="checkbox"
                    checked={mod.visible}
                    onChange={() => toggle(mod.type)}
                  />
                </label>
              </div>
            </div>

            <div className={styles.moduleRowSecondary}>
              <input
                type="text"
                className={styles.themeInput}
                value={mod.title ?? ""}
                placeholder="Module title"
                onChange={(e) => updateTitle(mod.type, e.target.value)}
                aria-label={`Title for ${MODULE_LABELS[mod.type] ?? mod.type}`}
              />
              {EDITABLE_MODULES.has(mod.type) ? (
                <>
                  <button
                    type="button"
                    className={styles.moduleEditBtn}
                    onClick={() =>
                      setExpanded(expanded === mod.type ? null : mod.type)
                    }
                  >
                    {expanded === mod.type ? "Close" : "Edit"}
                  </button>
                  <button
                    type="button"
                    className={styles.moduleResetBtn}
                    onClick={() => resetModuleTemplate(mod.type)}
                  >
                    Reset template
                  </button>
                </>
              ) : null}
            </div>

            {expanded === mod.type && mod.type === "bio" ? (
              <EncryptedBiographyEditor
                data={config.moduleData?.encryptedBiography}
                onChange={(encryptedBiography) =>
                  updateModuleData({ ...config.moduleData, encryptedBiography })
                }
              />
            ) : null}
            {expanded === mod.type && mod.type === "ciphers" ? (
              <CipherStandingEditor
                data={config.moduleData?.cipherStanding}
                onChange={(cipherStanding) =>
                  updateModuleData({ ...config.moduleData, cipherStanding })
                }
              />
            ) : null}
            {expanded === mod.type && mod.type === "links" ? (
              <NetNeighborLinksEditor
                data={config.moduleData?.netNeighborLinks}
                approvedNeighbors={approvedNeighbors}
                onChange={(netNeighborLinks) =>
                  updateModuleData({ ...config.moduleData, netNeighborLinks })
                }
              />
            ) : null}
            {expanded === mod.type && mod.type === "missions" ? (
              <MissionRecordsEditor
                data={config.moduleData?.missionRecords}
                onChange={(missionRecords) =>
                  updateModuleData({ ...config.moduleData, missionRecords })
                }
              />
            ) : null}
            {expanded === mod.type && mod.type === "spotify" ? (
              <SignalSoundtrackEditor
                data={config.moduleData?.signalSoundtrack}
                onChange={(signalSoundtrack) =>
                  updateModuleData({ ...config.moduleData, signalSoundtrack })
                }
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
