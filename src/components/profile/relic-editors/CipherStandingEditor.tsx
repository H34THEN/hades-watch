"use client";

import type { CipherStandingData } from "@/lib/profile/profile-module-data";
import {
  CIPHER_MOTTO_MAX,
  sanitizeCipherStandingInput,
} from "@/lib/profile/profile-module-data";
import { defaultCipherStandingData } from "@/lib/profile/profile-module-templates";
import styles from "@/components/profile/profile-pages.module.css";

interface CipherStandingEditorProps {
  data: CipherStandingData | undefined;
  onChange: (data: CipherStandingData) => void;
}

export function CipherStandingEditor({ data, onChange }: CipherStandingEditorProps) {
  const current = { ...defaultCipherStandingData(), ...data };

  function update(patch: Partial<CipherStandingData>) {
    onChange(sanitizeCipherStandingInput({ ...current, ...patch }));
  }

  return (
    <div className={styles.moduleEditor}>
      <label className={styles.themeLabel}>
        Display mode
        <select
          className={styles.themeInput}
          value={current.displayMode ?? "full"}
          onChange={(e) =>
            update({
              displayMode: e.target.value as CipherStandingData["displayMode"],
            })
          }
        >
          <option value="compact">Compact</option>
          <option value="full">Full</option>
          <option value="badges">Badge row only</option>
        </select>
      </label>
      <label className={styles.themeLabel}>
        Cipher motto / flavor line
        <textarea
          className={styles.moduleTextarea}
          rows={2}
          maxLength={CIPHER_MOTTO_MAX}
          value={current.motto ?? ""}
          placeholder="No algorithm is divine."
          onChange={(e) => update({ motto: e.target.value })}
        />
      </label>
      <p className={styles.moduleEditorNote}>
        Solve counts and earned cipher badges come from your dossier — they cannot be edited here.
      </p>
    </div>
  );
}
