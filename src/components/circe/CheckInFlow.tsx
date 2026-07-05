"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import type { CirceColorPreset } from "@/generated/prisma/client";
import { createCirceCheckInEntry } from "@/lib/circe/actions";
import type { TaxonomyTreeNode } from "@/lib/circe/taxonomy";
import type { CirceCheckInDraft } from "@/lib/circe/types";
import { CIRCE_DRAFT_STORAGE_KEY } from "@/lib/circe/types";
import { CirceBodySignalSummary } from "@/components/circe/CirceBodySignalSummary";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";
import { EmotionTaxonomySelector } from "@/components/circe/EmotionTaxonomySelector";
import {
  GroupedBodyAreaSelector,
  GroupedBodySensationSelector,
} from "@/components/circe/GroupedBodySelectors";
import { IntensitySlider } from "@/components/circe/IntensitySlider";
import { MoodColorFieldPicker } from "@/components/circe/MoodColorFieldPicker";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/circe/circe.module.css";

const STEPS = ["body", "sensation", "intensity", "tone", "color", "note", "ready"] as const;
type Step = (typeof STEPS)[number];

function loadDraft(): CirceCheckInDraft {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(CIRCE_DRAFT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CirceCheckInDraft) : {};
  } catch {
    return {};
  }
}

function saveDraft(draft: CirceCheckInDraft) {
  try {
    localStorage.setItem(CIRCE_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    /* ignore */
  }
}

interface CheckInFlowProps {
  colorPresets: CirceColorPreset[];
  taxonomyTree: TaxonomyTreeNode[];
  secondaryOptions: string[];
  recentColors: string[];
}

export function CheckInFlow({
  colorPresets,
  taxonomyTree,
  secondaryOptions,
  recentColors,
}: CheckInFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("body");
  const [draft, setDraft] = useState<CirceCheckInDraft>(() =>
    typeof window === "undefined" ? {} : loadDraft(),
  );
  const [status, setStatus] = useState<string | null>(null);

  const updateDraft = useCallback((patch: Partial<CirceCheckInDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      saveDraft(next);
      return next;
    });
  }, []);

  const stepIndex = STEPS.indexOf(step);

  function goNext() {
    const next = STEPS[stepIndex + 1];
    if (next) setStep(next);
  }

  function goBack() {
    const prev = STEPS[stepIndex - 1];
    if (prev) setStep(prev);
    else router.push("/arcane-tools/circe");
  }

  async function handleSave() {
    setStatus("Saving…");
    const result = await createCirceCheckInEntry(draft);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    localStorage.removeItem(CIRCE_DRAFT_STORAGE_KEY);
    setStatus("Entry Saved");
    if (result.data?.entryId) {
      router.push(`/arcane-tools/circe/reflection/${result.data.entryId}`);
    }
  }

  return (
    <div className="pb-4">
      {status ? (
        <CirceStatusBanner message={status} variant={status === "Entry Saved" ? "ok" : "default"} />
      ) : null}

      <CirceHudPanel accent title={`check-in.${step}`}>
        {step === "body" && (
          <GroupedBodyAreaSelector
            value={draft.bodyArea}
            onChange={(bodyArea) => updateDraft({ bodyArea })}
            secondary={draft.secondaryBodyAreas ?? []}
            onSecondaryChange={(secondaryBodyAreas) => updateDraft({ secondaryBodyAreas })}
          />
        )}
        {step === "sensation" && (
          <GroupedBodySensationSelector
            value={draft.bodySensation}
            onChange={(bodySensation) => updateDraft({ bodySensation })}
            secondary={draft.secondaryBodySensations ?? []}
            onSecondaryChange={(secondaryBodySensations) => updateDraft({ secondaryBodySensations })}
          />
        )}
        {step === "intensity" && (
          <>
            <p className="mb-4 text-sm text-muted-foreground">How strong is the signal right now?</p>
            <IntensitySlider
              value={draft.intensity ?? 4}
              onChange={(intensity) => updateDraft({ intensity })}
            />
          </>
        )}
        {step === "tone" && (
          <EmotionTaxonomySelector
            tree={taxonomyTree}
            secondaryOptions={secondaryOptions}
            value={draft}
            onChange={updateDraft}
          />
        )}
        {step === "color" && (
          <MoodColorFieldPicker
            presets={colorPresets}
            recentColors={recentColors}
            value={draft.colorHex}
            traits={draft.colorTraits}
            onChange={(colorHex, colorTraits) =>
              updateDraft({ colorHex, colorTraits: colorTraits ?? undefined })
            }
          />
        )}
        {step === "note" && (
          <>
            <p className="mb-4 text-sm text-muted-foreground">Optional note — quiet records are allowed.</p>
            <textarea
              value={draft.note ?? ""}
              onChange={(e) => updateDraft({ note: e.target.value })}
              rows={4}
              className="w-full border border-border bg-background/60 px-3 py-2.5 text-sm"
              placeholder="This is only an observation…"
            />
          </>
        )}
        {step === "ready" && (
          <div className="space-y-4">
            <p className="text-sm">Ready to save this private entry.</p>
            <CirceBodySignalSummary draft={draft} />
          </div>
        )}
      </CirceHudPanel>

      <div className={styles.stepNavSticky}>
        <CommandButton variant="secondary" onClick={goBack}>
          Back
        </CommandButton>
        {step !== "ready" ? (
          <CommandButton onClick={goNext}>Continue</CommandButton>
        ) : (
          <CommandButton onClick={handleSave}>Save</CommandButton>
        )}
      </div>
    </div>
  );
}
