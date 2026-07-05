"use client";

import Link from "next/link";
import styles from "@/components/arcane-tools/oracle.module.css";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";

type Props = {
  draft: AuxiliaryPanzerCharacterDraft;
  onChange?: (patch: Partial<AuxiliaryPanzerCharacterDraft>) => void;
  readOnly?: boolean;
};

export function AvatarForgePanel({ draft, onChange, readOnly = false }: Props) {
  const avatar = draft.avatar ?? {};
  const editable = !readOnly && onChange;

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Avatar Forge</h2>
      <div className="mt-4 flex min-h-[12rem] items-center justify-center border border-dashed border-border bg-background/40 p-6 text-center">
        {avatar.portraitUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar.portraitUrl} alt={avatar.altText ?? "Character portrait"} className="max-h-48 rounded-sm" />
        ) : (
          <div>
            <p className="text-sm text-muted-foreground">
              Avatar Forge integration will connect here. Your character can still be saved now.
            </p>
            <Link href="/profile/avatar/forge" className={`${styles.chip} mt-4 inline-block`}>
              Open Avatar Forge
            </Link>
          </div>
        )}
      </div>

      {editable ? (
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className={styles.sectionLabel}>Alt text</span>
            <input
              className={`${styles.input} mt-2`}
              value={avatar.altText ?? ""}
              onChange={(e) => onChange?.({ avatar: { ...avatar, altText: e.target.value } })}
              placeholder="Describe portrait for accessibility"
            />
          </label>
          <label className="block">
            <span className={styles.sectionLabel}>Portrait URL (optional)</span>
            <input
              className={`${styles.input} mt-2`}
              value={avatar.portraitUrl ?? ""}
              onChange={(e) => onChange?.({ avatar: { ...avatar, portraitUrl: e.target.value || undefined } })}
              placeholder="https://..."
            />
          </label>
        </div>
      ) : avatar.altText ? (
        <p className="mt-3 text-xs text-muted-foreground">Alt: {avatar.altText}</p>
      ) : null}
    </section>
  );
}
