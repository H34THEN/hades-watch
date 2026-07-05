"use client";

import { formatColorTraitShort } from "@/lib/circe/color-traits";
import { formatEmotionalToneLabel } from "@/lib/circe/taxonomy";
import type { CirceCheckInDraft } from "@/lib/circe/types";
import { CirceIntensityBar } from "@/components/circe/CirceIntensityBar";
import styles from "@/components/circe/circe.module.css";

export function CirceBodySignalSummary({ draft }: { draft: CirceCheckInDraft }) {
  const tone = formatEmotionalToneLabel(draft);

  return (
    <div className={`${styles.panel} ${styles.panelMagenta} rounded-sm p-4`}>
      <p className={styles.sectionLabel}>Body Signal Summary</p>
      <p className="mb-4 text-sm text-muted-foreground">
        This is what CIRCE will save. You can go back and change anything.
      </p>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {draft.bodyArea ? (
          <div>
            <dt className="text-muted-foreground">Body area</dt>
            <dd>{draft.bodyArea}</dd>
          </div>
        ) : null}
        {draft.secondaryBodyAreas?.length ? (
          <div>
            <dt className="text-muted-foreground">Secondary areas</dt>
            <dd>{draft.secondaryBodyAreas.join(", ")}</dd>
          </div>
        ) : null}
        {draft.bodySensation ? (
          <div>
            <dt className="text-muted-foreground">Sensation</dt>
            <dd>{draft.bodySensation}</dd>
          </div>
        ) : null}
        {draft.secondaryBodySensations?.length ? (
          <div>
            <dt className="text-muted-foreground">Secondary sensations</dt>
            <dd>{draft.secondaryBodySensations.join(", ")}</dd>
          </div>
        ) : null}
        {draft.intensity != null ? (
          <div className="sm:col-span-2">
            <dt className="mb-1 text-muted-foreground">Intensity</dt>
            <dd>
              <CirceIntensityBar value={draft.intensity} showLabel />
            </dd>
          </div>
        ) : null}
        {tone ? (
          <div>
            <dt className="text-muted-foreground">Tone</dt>
            <dd>{tone}</dd>
          </div>
        ) : null}
        {draft.emotionL1 ? (
          <div>
            <dt className="text-muted-foreground">L1</dt>
            <dd>{draft.emotionL1}</dd>
          </div>
        ) : null}
        {draft.secondaryEmotionTags?.length ? (
          <div>
            <dt className="text-muted-foreground">Secondary tags</dt>
            <dd>{draft.secondaryEmotionTags.join(", ")}</dd>
          </div>
        ) : null}
        {draft.colorHex ? (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Mood color</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-3">
              <span
                className={styles.colorOrb}
                style={{ width: "2.5rem", height: "2.5rem", background: draft.colorHex }}
              />
              <span>{draft.colorHex}</span>
              {draft.colorTraits ? (
                <span className="text-muted-foreground">{formatColorTraitShort(draft.colorTraits)}</span>
              ) : null}
            </dd>
          </div>
        ) : null}
        {draft.note ? (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Note</dt>
            <dd className="line-clamp-3">{draft.note}</dd>
          </div>
        ) : null}
      </dl>

      <p className="mt-4 font-mono text-[10px] tracking-wider text-primary uppercase">Private · locked</p>
    </div>
  );
}
