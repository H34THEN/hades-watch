import Link from "next/link";
import { notFound } from "next/navigation";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { CirceIntensityBar } from "@/components/circe/CirceIntensityBar";
import { DeleteEntryButton } from "@/components/circe/DeleteEntryButton";
import styles from "@/components/circe/circe.module.css";
import { formatColorTraitShort, deriveColorTraits } from "@/lib/circe/color-traits";
import { formatEmotionalToneLabel } from "@/lib/circe/taxonomy";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceEntryForUser } from "@/lib/circe/queries";
import {
  helpfulnessLabel,
  regulationToolLabel,
} from "@/lib/circe/regulation-sessions";

export const metadata = { title: "CIRCE Entry" };

function parseStringArray(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((t): t is string => typeof t === "string");
  return [];
}

export default async function CirceReviewEntryPage({
  params,
}: {
  params: Promise<{ entryId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { entryId } = await params;
  const entry = await getCirceEntryForUser(user.id, entryId);
  if (!entry) notFound();

  const linkedSource = entry.sourceEntryId
    ? await getCirceEntryForUser(user.id, entry.sourceEntryId)
    : null;

  const secondaryTags = parseStringArray(entry.secondaryEmotionTags);
  const secondaryAreas = parseStringArray(entry.secondaryBodyAreas);
  const secondarySensations = parseStringArray(entry.secondaryBodySensations);
  const toneLabel = formatEmotionalToneLabel(entry);
  const colorTraits = entry.colorHex ? deriveColorTraits(entry.colorHex) : null;

  return (
    <CirceShell backHref="/arcane-tools/circe/review">
      <CircePageHeader title="Entry Detail" subtitle="This record belongs to you." />

      <CirceHudPanel accent>
        <div className={styles.entrySection}>
          <p className={styles.sectionLabel}>Body signal</p>
          <dl className="grid gap-2 text-sm">
            {entry.bodyArea ? (
              <div>
                <dt className="text-muted-foreground">Area</dt>
                <dd>{entry.bodyArea}</dd>
              </div>
            ) : null}
            {secondaryAreas.length > 0 ? (
              <div>
                <dt className="text-muted-foreground">Secondary areas</dt>
                <dd>{secondaryAreas.join(", ")}</dd>
              </div>
            ) : null}
            {entry.bodySensation ? (
              <div>
                <dt className="text-muted-foreground">Sensation</dt>
                <dd>{entry.bodySensation}</dd>
              </div>
            ) : null}
            {secondarySensations.length > 0 ? (
              <div>
                <dt className="text-muted-foreground">Secondary sensations</dt>
                <dd>{secondarySensations.join(", ")}</dd>
              </div>
            ) : null}
            {entry.intensity != null ? (
              <div>
                <dt className="text-muted-foreground">Intensity</dt>
                <dd className="mt-1 max-w-xs">
                  <CirceIntensityBar value={entry.intensity} showLabel />
                </dd>
              </div>
            ) : null}
            {!entry.bodyArea && !entry.bodySensation && entry.intensity == null && entry.entryMode !== "REGULATION" ? (
              <p className="text-muted-foreground">No body fields recorded.</p>
            ) : null}
          </dl>
        </div>

        {(toneLabel || entry.emotionL1 || secondaryTags.length > 0) && entry.entryMode !== "REGULATION" ? (
          <div className={styles.entrySection}>
            <p className={styles.sectionLabel}>Emotional tone</p>
            <dl className="grid gap-2 text-sm">
              {entry.emotionL1 ? (
                <div>
                  <dt className="text-muted-foreground">L1</dt>
                  <dd>{entry.emotionL1}</dd>
                </div>
              ) : null}
              {entry.emotionL2 ? (
                <div>
                  <dt className="text-muted-foreground">L2</dt>
                  <dd>{entry.emotionL2}</dd>
                </div>
              ) : null}
              {entry.emotionL3 ? (
                <div>
                  <dt className="text-muted-foreground">L3</dt>
                  <dd>{entry.emotionL3}</dd>
                </div>
              ) : null}
              {toneLabel ? (
                <div>
                  <dt className="text-muted-foreground">Display tone</dt>
                  <dd>{toneLabel}</dd>
                </div>
              ) : null}
              {secondaryTags.length > 0 ? (
                <div>
                  <dt className="text-muted-foreground">Secondary tags</dt>
                  <dd>{secondaryTags.join(", ")}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : null}

        {entry.colorHex ? (
          <div className={styles.entrySection}>
            <p className={styles.sectionLabel}>Mood color</p>
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={styles.colorOrb}
                style={{ background: entry.colorHex, width: "3rem", height: "3rem" }}
              />
              <dl className="text-sm">
                <div>
                  <dt className="text-muted-foreground">Hex</dt>
                  <dd>{entry.colorHex}</dd>
                </div>
                {entry.colorFamily ? (
                  <div>
                    <dt className="text-muted-foreground">Family</dt>
                    <dd>{entry.colorFamily}</dd>
                  </div>
                ) : null}
                {entry.colorTemperature ? (
                  <div>
                    <dt className="text-muted-foreground">Temperature</dt>
                    <dd>{entry.colorTemperature}</dd>
                  </div>
                ) : null}
                {entry.colorBrightnessLabel ? (
                  <div>
                    <dt className="text-muted-foreground">Brightness</dt>
                    <dd>{entry.colorBrightnessLabel}</dd>
                  </div>
                ) : null}
                {entry.colorSaturationLabel ? (
                  <div>
                    <dt className="text-muted-foreground">Saturation</dt>
                    <dd>{entry.colorSaturationLabel}</dd>
                  </div>
                ) : null}
                {colorTraits ? (
                  <div>
                    <dt className="text-muted-foreground">Preview</dt>
                    <dd>{formatColorTraitShort(colorTraits)}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Only you decide what this color means.</p>
          </div>
        ) : null}

        {entry.reflection ? (
          <div className={styles.entrySection}>
            <p className={styles.sectionLabel}>Reflection</p>
            <p className="text-sm">{entry.reflection}</p>
          </div>
        ) : null}

        {entry.entryMode === "REGULATION" ? (
          <div className={styles.entrySection}>
            <p className={styles.sectionLabel}>Support session</p>
            <dl className="grid gap-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Support Tool</dt>
                <dd>{regulationToolLabel(entry.regulationType)}</dd>
              </div>
              {entry.regulationDurationSec != null ? (
                <div>
                  <dt className="text-muted-foreground">Session Length</dt>
                  <dd>{entry.regulationDurationSec}s</dd>
                </div>
              ) : null}
              {entry.regulationSteps != null ? (
                <div>
                  <dt className="text-muted-foreground">Steps Completed</dt>
                  <dd>{entry.regulationSteps}</dd>
                </div>
              ) : null}
              {entry.regulationRounds != null ? (
                <div>
                  <dt className="text-muted-foreground">Rounds</dt>
                  <dd>{entry.regulationRounds}</dd>
                </div>
              ) : null}
              {entry.regulationPaceMs != null ? (
                <div>
                  <dt className="text-muted-foreground">Pace</dt>
                  <dd>{entry.regulationPaceMs}ms</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-muted-foreground">Completed</dt>
                <dd>{entry.regulationCompleted === false ? "Partial" : "Yes"}</dd>
              </div>
              {entry.helpfulnessRating ? (
                <div>
                  <dt className="text-muted-foreground">Helpfulness</dt>
                  <dd>{helpfulnessLabel(entry.helpfulnessRating)}</dd>
                </div>
              ) : null}
              {entry.helpfulnessNote ? (
                <div>
                  <dt className="text-muted-foreground">Private support note</dt>
                  <dd>{entry.helpfulnessNote}</dd>
                </div>
              ) : null}
              {linkedSource ? (
                <div>
                  <dt className="text-muted-foreground">Linked Signal</dt>
                  <dd>
                    <Link href={`/arcane-tools/circe/review/${linkedSource.id}`} className="text-primary hover:underline">
                      {[linkedSource.bodyArea, linkedSource.bodySensation].filter(Boolean).join(" · ") ||
                        "Earlier check-in"}
                    </Link>
                  </dd>
                </div>
              ) : null}
            </dl>
            {linkedSource ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Support used after this signal. This is only an observation.
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">Private support record.</p>
            )}
          </div>
        ) : null}

        {entry.note ? (
          <div className={styles.entrySection}>
            <p className={styles.sectionLabel}>Note</p>
            <p className="text-sm">{entry.note}</p>
          </div>
        ) : null}

        <div className={styles.entrySection}>
          <p className={styles.sectionLabel}>Privacy</p>
          <p className="text-sm text-muted-foreground">
            Private · saved {new Date(entry.createdAt).toLocaleString()}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Delete removes it from CIRCE review and pattern summaries.
          </p>
        </div>
      </CirceHudPanel>

      <p className="mt-4 text-sm">
        <Link href="/arcane-tools/circe/strands" className="text-primary hover:underline">
          View in color strands
        </Link>
      </p>

      <div className="mt-6">
        <DeleteEntryButton entryId={entry.id} />
      </div>
    </CirceShell>
  );
}
