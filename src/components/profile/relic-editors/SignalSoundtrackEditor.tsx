"use client";

import type { SignalSoundtrackData } from "@/lib/profile/profile-module-data";
import {
  MISSION_INTRO_MAX,
  sanitizeSignalSoundtrackInput,
} from "@/lib/profile/profile-module-data";
import { defaultSignalSoundtrackData } from "@/lib/profile/signal-soundtrack";
import styles from "@/components/profile/profile-pages.module.css";

interface SignalSoundtrackEditorProps {
  data: SignalSoundtrackData | undefined;
  onChange: (data: SignalSoundtrackData) => void;
}

export function SignalSoundtrackEditor({ data, onChange }: SignalSoundtrackEditorProps) {
  const current = { ...defaultSignalSoundtrackData(), ...data };

  function update(patch: Partial<SignalSoundtrackData>) {
    onChange(sanitizeSignalSoundtrackInput({ ...current, ...patch }));
  }

  function resetStarter() {
    onChange(sanitizeSignalSoundtrackInput(defaultSignalSoundtrackData()));
  }

  return (
    <div className={styles.moduleEditor}>
      <label className={styles.themeLabel}>
        Module title
        <input
          type="text"
          className={styles.themeInput}
          value={current.title ?? "SIGNAL SOUNDTRACK"}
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
      <p className={styles.moduleEditorNote}>
        Playlist URL is set in Profile Edit (Spotify public playlist only). No autoplay. No untrusted
        audio embeds.
      </p>
      <button type="button" className={styles.moduleResetBtn} onClick={resetStarter}>
        Reset to starter template
      </button>
    </div>
  );
}
