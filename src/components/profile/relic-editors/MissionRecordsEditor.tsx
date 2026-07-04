"use client";

import type { MissionRecordsData } from "@/lib/profile/profile-module-data";
import {
  MISSION_INTRO_MAX,
  sanitizeMissionRecordsInput,
} from "@/lib/profile/profile-module-data";
import { defaultMissionRecordsData } from "@/lib/profile/profile-module-templates";
import styles from "@/components/profile/profile-pages.module.css";

interface MissionRecordsEditorProps {
  data: MissionRecordsData | undefined;
  onChange: (data: MissionRecordsData) => void;
}

export function MissionRecordsEditor({ data, onChange }: MissionRecordsEditorProps) {
  const current = { ...defaultMissionRecordsData(), ...data };

  function update(patch: Partial<MissionRecordsData>) {
    onChange(sanitizeMissionRecordsInput({ ...current, ...patch }));
  }

  function resetStarter() {
    onChange(sanitizeMissionRecordsInput(defaultMissionRecordsData()));
  }

  return (
    <div className={styles.moduleEditor}>
      <label className={styles.themeLabel}>
        Module title
        <input
          type="text"
          className={styles.themeInput}
          value={current.title ?? "MISSION RECORDS"}
          maxLength={80}
          onChange={(e) => update({ title: e.target.value })}
        />
      </label>
      <label className={styles.themeLabel}>
        Intro / subtitle
        <textarea
          className={styles.moduleTextarea}
          rows={3}
          maxLength={MISSION_INTRO_MAX}
          value={current.intro ?? ""}
          onChange={(e) => update({ intro: e.target.value })}
        />
      </label>
      <label className={styles.themeLabel}>
        Display mode
        <select
          className={styles.themeInput}
          value={current.displayMode ?? "full"}
          onChange={(e) =>
            update({ displayMode: e.target.value as MissionRecordsData["displayMode"] })
          }
        >
          <option value="compact">Compact</option>
          <option value="full">Full</option>
          <option value="timeline">Timeline</option>
        </select>
      </label>
      <label className={styles.moduleSwitchLabel}>
        <input
          type="checkbox"
          checked={current.showFactionMarks !== false}
          onChange={(e) => update({ showFactionMarks: e.target.checked })}
        />
        Show faction marks
      </label>
      <label className={styles.moduleSwitchLabel}>
        <input
          type="checkbox"
          checked={current.showRewards !== false}
          onChange={(e) => update({ showRewards: e.target.checked })}
        />
        Show earned rewards
      </label>
      <label className={styles.moduleSwitchLabel}>
        <input
          type="checkbox"
          checked={current.showDates !== false}
          onChange={(e) => update({ showDates: e.target.checked })}
        />
        Show completion dates
      </label>
      <p className={styles.moduleEditorNote}>
        Mission completions come from your dossier — they cannot be edited or faked here.
      </p>
      <button type="button" className={styles.moduleResetBtn} onClick={resetStarter}>
        Reset to starter template
      </button>
    </div>
  );
}
