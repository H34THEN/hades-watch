"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/components/arcane-tools/oracle.module.css";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";

type Props = {
  draft: AuxiliaryPanzerCharacterDraft;
  onChange?: (patch: Partial<AuxiliaryPanzerCharacterDraft>) => void;
  readOnly?: boolean;
};

export function AvatarForgePanel({ draft, onChange, readOnly = false }: Props) {
  const pathname = usePathname();
  const avatar = draft.avatar ?? {};
  const editable = !readOnly && onChange;
  const returnPath = pathname ?? `/arcane-tools/auxiliary-panzer/characters/${draft.id}`;
  const forgeHref = `/profile/avatar/forge?returnTo=${encodeURIComponent(returnPath)}`;

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Avatar Forge</h2>

      <div className={`${styles.previewStrip} mt-3`}>
        {draft.speciesName ? (
          <span className={styles.previewChip}>Frame: {draft.speciesName}</span>
        ) : null}
        {draft.className ? (
          <span className={styles.previewChip}>Pose: {draft.className}</span>
        ) : null}
        {draft.hadesWatchOverlay?.enabled ? (
          <span className={styles.previewChip}>Overlay: {draft.hadesWatchOverlay.mode}</span>
        ) : null}
        {avatar.speciesFrameId ? (
          <span className={styles.previewChip}>Frame ID: {avatar.speciesFrameId}</span>
        ) : null}
      </div>

      <div className="mt-4 flex min-h-[12rem] items-center justify-center border border-dashed border-border bg-background/40 p-6 text-center">
        {avatar.portraitUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar.portraitUrl} alt={avatar.altText ?? "Character portrait"} className="max-h-48 rounded-sm" />
        ) : (
          <div>
            <p className="text-sm text-muted-foreground">
              Avatar Forge integration will connect here. Your dossier can be saved now.
            </p>
            <Link href={forgeHref} className={`${styles.chip} mt-4 inline-block`}>
              Open Avatar Forge
            </Link>
          </div>
        )}
      </div>

      {avatar.portraitUrl || avatar.tokenUrl ? (
        <dl className="mt-4 grid gap-2 text-sm">
          {avatar.portraitUrl ? (
            <div>
              <dt className={styles.sectionLabel}>Portrait</dt>
              <dd className="truncate text-muted-foreground">{avatar.portraitUrl}</dd>
            </div>
          ) : null}
          {avatar.tokenUrl ? (
            <div>
              <dt className={styles.sectionLabel}>Token</dt>
              <dd className="truncate text-muted-foreground">{avatar.tokenUrl}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      {editable ? (
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className={styles.sectionLabel}>Alt text (recommended)</span>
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
          <label className="block">
            <span className={styles.sectionLabel}>Token URL (optional)</span>
            <input
              className={`${styles.input} mt-2`}
              value={avatar.tokenUrl ?? ""}
              onChange={(e) => onChange?.({ avatar: { ...avatar, tokenUrl: e.target.value || undefined } })}
              placeholder="https://..."
            />
          </label>
          <Link href={forgeHref} className={styles.chip}>
            Open Avatar Forge
          </Link>
        </div>
      ) : avatar.altText ? (
        <p className="mt-3 text-xs text-muted-foreground">Alt: {avatar.altText}</p>
      ) : (
        <Link href={forgeHref} className={`${styles.chip} mt-3 inline-block`}>
          Open Avatar Forge
        </Link>
      )}
    </section>
  );
}
