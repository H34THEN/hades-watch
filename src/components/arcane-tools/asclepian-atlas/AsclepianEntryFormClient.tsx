"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AsclepianBodyMap,
  AsclepianRegionSelectFallback,
} from "@/components/arcane-tools/asclepian-atlas/AsclepianBodyMap";
import { AsclepianContextTagPicker } from "@/components/arcane-tools/asclepian-atlas/AsclepianContextTagPicker";
import { AsclepianGlobalRatings } from "@/components/arcane-tools/asclepian-atlas/AsclepianGlobalRatings";
import { AsclepianMarkerEditor, AsclepianMarkerList } from "@/components/arcane-tools/asclepian-atlas/AsclepianMarkerList";
import { AsclepianSafetyNotice } from "@/components/arcane-tools/asclepian-atlas/AsclepianSafetyNotice";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { createAsclepianAtlasEntryAction } from "@/lib/actions/asclepian-atlas";
import { ASCLEPIAN_CHECK_IN_TYPES } from "@/lib/arcane-tools/asclepian-atlas/check-in-types";
import { sanitizeTag } from "@/lib/arcane-tools/asclepian-atlas/schema";
import type {
  AsclepianAtlasEntryDraft,
  AsclepianAtlasSettings,
  AsclepianBodyOrientation,
  AsclepianCheckInType,
  AsclepianMarker,
} from "@/lib/arcane-tools/asclepian-atlas/types";
import { ATLAS_DRAFT_STORAGE_KEY } from "@/lib/arcane-tools/asclepian-atlas/types";
import { cn } from "@/lib/utils";

function newMarkerId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `m-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function emptyDraft(checkInType: AsclepianCheckInType = "full_body_check_in"): AsclepianAtlasEntryDraft {
  return {
    checkInType,
    selectedOrientation: "front",
    markers: [],
    contextTags: [],
    globalRatings: {},
    overallNotes: "",
    markedForReview: false,
  };
}

export function AsclepianEntryFormClient({
  settings,
  initialCheckInType,
}: {
  settings: AsclepianAtlasSettings;
  initialCheckInType?: AsclepianCheckInType;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<AsclepianAtlasEntryDraft>(() =>
    emptyDraft(initialCheckInType ?? "full_body_check_in"),
  );
  const [pendingMarker, setPendingMarker] = useState<Partial<AsclepianMarker> | null>(null);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [regionFallback, setRegionFallback] = useState("");
  const [customTag, setCustomTag] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(ATLAS_DRAFT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AsclepianAtlasEntryDraft;
      if (parsed.markers?.length || parsed.overallNotes) return "A saved draft was found.";
    } catch {
      /* ignore */
    }
    return null;
  });
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    try {
      if (draft.markers.length || draft.overallNotes?.trim()) {
        localStorage.setItem(ATLAS_DRAFT_STORAGE_KEY, JSON.stringify(draft));
      }
    } catch {
      /* ignore */
    }
  }, [draft]);

  const restoreDraft = () => {
    try {
      const raw = localStorage.getItem(ATLAS_DRAFT_STORAGE_KEY);
      if (raw) setDraft(JSON.parse(raw));
      setDraftNotice(null);
    } catch {
      setDraftNotice(null);
    }
  };

  const discardDraft = () => {
    localStorage.removeItem(ATLAS_DRAFT_STORAGE_KEY);
    setDraft(emptyDraft(initialCheckInType ?? "full_body_check_in"));
    setDraftNotice(null);
  };

  const startMarkerAt = useCallback(
    (xPercent: number, yPercent: number) => {
      setPendingMarker({
        id: newMarkerId(),
        orientation: draft.selectedOrientation,
        bodyRegion: regionFallback || "whole_body",
        xPercent,
        yPercent,
        markerType: "pain",
        intensity: 5,
        createdAt: new Date().toISOString(),
      });
      setSelectedMarkerId(null);
    },
    [draft.selectedOrientation, regionFallback],
  );

  const addMarkerFromForm = () => {
    if (!regionFallback) {
      setError("Select a body region for accessible placement.");
      return;
    }
    setPendingMarker({
      id: newMarkerId(),
      orientation: draft.selectedOrientation,
      bodyRegion: regionFallback,
      xPercent: 50,
      yPercent: 50,
      markerType: "pain",
      intensity: 5,
      createdAt: new Date().toISOString(),
    });
  };

  const commitPendingMarker = () => {
    if (!pendingMarker?.markerType || pendingMarker.intensity === undefined) return;
    const full: AsclepianMarker = {
      id: pendingMarker.id ?? newMarkerId(),
      orientation: pendingMarker.orientation ?? draft.selectedOrientation,
      bodyRegion: pendingMarker.bodyRegion ?? regionFallback ?? "whole_body",
      bodySubregion: pendingMarker.bodySubregion,
      xPercent: pendingMarker.xPercent,
      yPercent: pendingMarker.yPercent,
      markerType: pendingMarker.markerType,
      intensity: pendingMarker.intensity,
      duration: pendingMarker.duration,
      frequency: pendingMarker.frequency,
      notes: pendingMarker.notes,
      createdAt: pendingMarker.createdAt ?? new Date().toISOString(),
    };
    setDraft((d) => ({ ...d, markers: [...d.markers, full] }));
    setPendingMarker(null);
    setError(null);
  };

  const saveEntry = () => {
    setError(null);
    if (!draft.markers.length) {
      setError("Add at least one body marker before saving.");
      return;
    }
    const tags = [...draft.contextTags];
    const custom = sanitizeTag(customTag);
    if (custom && !tags.includes(custom)) tags.push(custom);

    startTransition(async () => {
      const result = await createAsclepianAtlasEntryAction({
        title: draft.title,
        checkInType: draft.checkInType,
        markers: draft.markers,
        contextTags: tags,
        globalRatings: draft.globalRatings,
        overallNotes: draft.overallNotes,
        markedForReview: draft.markedForReview,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      localStorage.removeItem(ATLAS_DRAFT_STORAGE_KEY);
      router.push(`/arcane-tools/asclepian-atlas/entry/${result.data!.entryId}`);
    });
  };

  const editingMarker = selectedMarkerId
    ? draft.markers.find((m) => m.id === selectedMarkerId)
    : null;

  return (
    <div className={cn(settings.lowStimulation && styles.lowStim, settings.highContrast && styles.highContrast)}>
      <AsclepianSafetyNotice compact />

      {draftNotice ? (
        <SystemAlert
          title="Draft available"
          message={draftNotice}
          variant="info"
          className="mb-4"
        />
      ) : null}
      {draftNotice ? (
        <div className="mb-4 flex gap-2">
          <CommandButton size="sm" variant="outline" onClick={restoreDraft}>
            Restore draft
          </CommandButton>
          <CommandButton size="sm" variant="outline" onClick={discardDraft}>
            Discard draft
          </CommandButton>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className={styles.formSection}>
            <label className={styles.formLabel} htmlFor="check-in-type">
              Check-in type
            </label>
            <select
              id="check-in-type"
              className={styles.select}
              value={draft.checkInType}
              onChange={(e) =>
                setDraft((d) => ({ ...d, checkInType: e.target.value as AsclepianCheckInType }))
              }
            >
              {ASCLEPIAN_CHECK_IN_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <AsclepianBodyMap
            orientation={draft.selectedOrientation}
            onOrientationChange={(o: AsclepianBodyOrientation) =>
              setDraft((d) => ({ ...d, selectedOrientation: o }))
            }
            markers={draft.markers}
            onMapClick={startMarkerAt}
            onMarkerSelect={setSelectedMarkerId}
            selectedMarkerId={selectedMarkerId}
            highContrast={settings.highContrast}
            markerShapeMode={settings.markerShapeMode}
          />

          <AsclepianRegionSelectFallback
            orientation={draft.selectedOrientation}
            bodyRegion={regionFallback}
            onRegionChange={setRegionFallback}
          />
          <CommandButton size="sm" variant="outline" className="mt-2" onClick={addMarkerFromForm}>
            Add marker by region
          </CommandButton>
        </div>

        <div>
          {(pendingMarker || editingMarker) && !editingMarker ? (
            <AsclepianMarkerEditor
              marker={pendingMarker ?? {}}
              sensitiveEnabled={settings.sensitiveTagsEnabled}
              onChange={setPendingMarker}
              onAdd={commitPendingMarker}
              onCancel={() => setPendingMarker(null)}
              isNew
            />
          ) : null}

          {editingMarker ? (
            <AsclepianMarkerEditor
              marker={editingMarker}
              sensitiveEnabled={settings.sensitiveTagsEnabled}
              onChange={(m) =>
                setDraft((d) => ({
                  ...d,
                  markers: d.markers.map((x) => (x.id === editingMarker.id ? { ...x, ...m } as AsclepianMarker : x)),
                }))
              }
              onCancel={() => setSelectedMarkerId(null)}
            />
          ) : null}

          <div className={`${styles.formSection} mt-4`}>
            <p className={styles.formLabel}>Markers ({draft.markers.length})</p>
            <AsclepianMarkerList
              markers={draft.markers}
              selectedId={selectedMarkerId}
              onSelect={setSelectedMarkerId}
              onRemove={(id) =>
                setDraft((d) => ({ ...d, markers: d.markers.filter((m) => m.id !== id) }))
              }
            />
          </div>

          <AsclepianGlobalRatings
            ratings={draft.globalRatings}
            onChange={(globalRatings) => setDraft((d) => ({ ...d, globalRatings }))}
          />

          <AsclepianContextTagPicker
            selected={draft.contextTags}
            onChange={(contextTags) => setDraft((d) => ({ ...d, contextTags }))}
            sensitiveEnabled={settings.sensitiveTagsEnabled}
            customTag={customTag}
            onCustomTagChange={setCustomTag}
          />

          <label className={styles.formSection}>
            <span className={styles.formLabel}>Overall notes</span>
            <textarea
              className={styles.textarea}
              value={draft.overallNotes ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, overallNotes: e.target.value }))}
              maxLength={5000}
            />
          </label>

          <label className="mb-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.markedForReview ?? false}
              onChange={(e) => setDraft((d) => ({ ...d, markedForReview: e.target.checked }))}
            />
            Mark for later review
          </label>

          {error ? <SystemAlert title="Could not save" message={error} variant="error" className="mb-4" /> : null}

          <CommandButton onClick={saveEntry} disabled={isPending}>
            {isPending ? "Saving…" : "Save private entry"}
          </CommandButton>
        </div>
      </div>
    </div>
  );
}
