"use client";

import { enabledMarkerTypes, markerTypeLabel } from "@/lib/arcane-tools/asclepian-atlas/marker-types";
import { bodyRegionLabel } from "@/lib/arcane-tools/asclepian-atlas/body-regions";
import type { AsclepianMarker } from "@/lib/arcane-tools/asclepian-atlas/types";
import { intensityLabel } from "@/components/arcane-tools/asclepian-atlas/AsclepianGlobalRatings";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";

export function AsclepianMarkerList({
  markers,
  selectedId,
  onSelect,
  onRemove,
}: {
  markers: AsclepianMarker[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onRemove?: (id: string) => void;
}) {
  if (!markers.length) {
    return <p className="text-sm text-muted-foreground">No markers yet. Place one on the map or use the form.</p>;
  }

  return (
    <ul className={styles.markerList} aria-label="Body markers">
      {markers.map((m, i) => (
        <li
          key={m.id}
          className={styles.markerListItem}
          aria-current={selectedId === m.id ? "true" : undefined}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <button
              type="button"
              className="text-left text-sm hover:text-primary"
              onClick={() => onSelect?.(m.id)}
            >
              <span className="font-mono text-primary">#{i + 1}</span>{" "}
              {markerTypeLabel(m.markerType)} · {bodyRegionLabel(m.bodyRegion)} ·{" "}
              {m.intensity}/10 ({intensityLabel(m.intensity)})
            </button>
            {onRemove ? (
              <button
                type="button"
                className="font-mono text-xs text-muted-foreground hover:text-destructive"
                onClick={() => onRemove(m.id)}
              >
                Remove
              </button>
            ) : null}
          </div>
          {m.notes ? <p className="mt-1 text-xs text-muted-foreground">{m.notes}</p> : null}
        </li>
      ))}
    </ul>
  );
}

export function AsclepianMarkerEditor({
  marker,
  sensitiveEnabled,
  onChange,
  onAdd,
  onCancel,
  isNew,
}: {
  marker: Partial<AsclepianMarker>;
  sensitiveEnabled: boolean;
  onChange: (m: Partial<AsclepianMarker>) => void;
  onAdd?: () => void;
  onCancel?: () => void;
  isNew?: boolean;
}) {
  const types = enabledMarkerTypes(sensitiveEnabled);

  return (
    <div className={`${styles.panel} ${styles.panelGreen}`}>
      <p className={styles.formLabel}>{isNew ? "New marker" : "Edit marker"}</p>

      <label className="mt-2 block">
        <span className={styles.formLabel}>Marker type</span>
        <select
          className={styles.select}
          value={marker.markerType ?? "pain"}
          onChange={(e) => onChange({ ...marker, markerType: e.target.value as AsclepianMarker["markerType"] })}
        >
          {types.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-3 block">
        <span className={styles.formLabel}>Intensity (0–10)</span>
        <input
          type="range"
          min={0}
          max={10}
          value={marker.intensity ?? 5}
          onChange={(e) => onChange({ ...marker, intensity: Number(e.target.value) })}
          className="w-full"
        />
        <span className="font-mono text-xs">
          {marker.intensity ?? 5} — {intensityLabel(marker.intensity ?? 5)}
        </span>
      </label>

      <label className="mt-3 block">
        <span className={styles.formLabel}>Notes</span>
        <textarea
          className={styles.textarea}
          value={marker.notes ?? ""}
          onChange={(e) => onChange({ ...marker, notes: e.target.value })}
          placeholder="What does it feel like? When did you notice it?"
          maxLength={2000}
        />
      </label>

      <div className="mt-3 flex flex-wrap gap-2">
        {onAdd ? (
          <button type="button" className={styles.chip} onClick={onAdd}>
            {isNew ? "Add marker" : "Update marker"}
          </button>
        ) : null}
        {onCancel ? (
          <button type="button" className={styles.chip} onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </div>
  );
}
