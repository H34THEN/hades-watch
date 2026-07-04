"use client";

import type { EncryptedBiographyData } from "@/lib/profile/profile-module-data";
import {
  BIO_LINE_MAX,
  BIO_PUBLIC_MAX,
  sanitizeEncryptedBiographyInput,
} from "@/lib/profile/profile-module-data";
import {
  defaultEncryptedBiographyData,
  ENCRYPTED_BIO_DEFAULT_TITLE,
  ENCRYPTED_BIO_STARTER_ENCRYPTED_LINE,
  ENCRYPTED_BIO_STARTER_PUBLIC,
} from "@/lib/profile/profile-module-templates";
import styles from "@/components/profile/profile-pages.module.css";

interface EncryptedBiographyEditorProps {
  data: EncryptedBiographyData | undefined;
  onChange: (data: EncryptedBiographyData) => void;
}

export function EncryptedBiographyEditor({ data, onChange }: EncryptedBiographyEditorProps) {
  const current = { ...defaultEncryptedBiographyData(), ...data };

  function update(patch: Partial<EncryptedBiographyData>) {
    onChange(
      sanitizeEncryptedBiographyInput({
        ...current,
        ...patch,
        updatedAt: new Date().toISOString(),
      }),
    );
  }

  function resetStarter() {
    onChange(
      sanitizeEncryptedBiographyInput({
        ...defaultEncryptedBiographyData(),
        updatedAt: new Date().toISOString(),
      }),
    );
  }

  return (
    <div className={styles.moduleEditor}>
      <label className={styles.themeLabel}>
        Module title
        <input
          type="text"
          className={styles.themeInput}
          value={current.title ?? ENCRYPTED_BIO_DEFAULT_TITLE}
          maxLength={80}
          onChange={(e) => update({ title: e.target.value })}
        />
      </label>
      <label className={styles.themeLabel}>
        Public biography
        <textarea
          className={styles.moduleTextarea}
          rows={5}
          maxLength={BIO_PUBLIC_MAX}
          value={current.publicBio ?? ""}
          placeholder={ENCRYPTED_BIO_STARTER_PUBLIC}
          onChange={(e) => update({ publicBio: e.target.value })}
        />
      </label>
      <label className={styles.themeLabel}>
        Encrypted flavor line
        <textarea
          className={styles.moduleTextarea}
          rows={2}
          maxLength={BIO_LINE_MAX}
          value={current.encryptedLine ?? ENCRYPTED_BIO_STARTER_ENCRYPTED_LINE}
          onChange={(e) => update({ encryptedLine: e.target.value })}
        />
      </label>
      <label className={styles.themeLabel}>
        Visibility
        <select
          className={styles.themeInput}
          value={current.clearanceLabel ?? "public"}
          onChange={(e) =>
            update({
              clearanceLabel: e.target.value === "private" ? "private" : "public",
            })
          }
        >
          <option value="public">Public Relic</option>
          <option value="private">Private Draft</option>
        </select>
      </label>
      <button type="button" className={styles.moduleResetBtn} onClick={resetStarter}>
        Reset to starter template
      </button>
    </div>
  );
}
