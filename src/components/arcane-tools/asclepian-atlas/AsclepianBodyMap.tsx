"use client";

import { useCallback } from "react";
import { AsclepianBodyOutline } from "@/components/arcane-tools/asclepian-atlas/AsclepianBodyOutline";
import { AsclepianMapMarker } from "@/components/arcane-tools/asclepian-atlas/AsclepianMapMarker";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { regionsForOrientation } from "@/lib/arcane-tools/asclepian-atlas/body-regions";
import type { AsclepianBodyOrientation, AsclepianMarker } from "@/lib/arcane-tools/asclepian-atlas/types";
import { cn } from "@/lib/utils";

const ORIENTATIONS: { id: AsclepianBodyOrientation; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
];

interface AsclepianBodyMapProps {
  orientation: AsclepianBodyOrientation;
  onOrientationChange: (o: AsclepianBodyOrientation) => void;
  markers: AsclepianMarker[];
  onMapClick: (xPercent: number, yPercent: number) => void;
  onMarkerSelect?: (id: string) => void;
  selectedMarkerId?: string | null;
  highContrast?: boolean;
  readOnly?: boolean;
  markerShapeMode?: "color_and_shape" | "shape_first" | "plain";
}

export function AsclepianBodyMap({
  orientation,
  onOrientationChange,
  markers,
  onMapClick,
  onMarkerSelect,
  selectedMarkerId,
  highContrast = false,
  readOnly = false,
  markerShapeMode = "color_and_shape",
}: AsclepianBodyMapProps) {
  const visibleMarkers = markers.filter((m) => m.orientation === orientation);

  const handlePointer = useCallback(
    (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
      if (readOnly) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const clientX = "touches" in e ? e.touches[0]?.clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0]?.clientY : e.clientY;
      if (clientX === undefined || clientY === undefined) return;
      const xPercent = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
      const yPercent = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
      onMapClick(xPercent, yPercent);
    },
    [onMapClick, readOnly],
  );

  return (
    <div>
      <div className={styles.chipRow} role="tablist" aria-label="Body orientation">
        {ORIENTATIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={orientation === o.id}
            className={cn(styles.chip, orientation === o.id && styles.chipSelected)}
            onClick={() => onOrientationChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div
        className={cn(styles.bodyMapWrap, highContrast && styles.bodyMapWrapHighContrast, "mt-3")}
        onClick={handlePointer}
        onTouchEnd={handlePointer}
        role={readOnly ? "img" : "button"}
        aria-label={readOnly ? "Body map with markers" : "Tap or click to place a marker on the body map"}
      >
        <AsclepianBodyOutline orientation={orientation} highContrast={highContrast} />
        {visibleMarkers.map((m) => (
          <AsclepianMapMarker
            key={m.id}
            marker={m}
            index={markers.indexOf(m)}
            shapeMode={markerShapeMode}
            selected={selectedMarkerId === m.id}
            onSelect={onMarkerSelect ? () => onMarkerSelect(m.id) : undefined}
          />
        ))}
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {readOnly
          ? "Recorded markers on this orientation."
          : "Click or tap the outline to place a marker. Use the region form below for keyboard access."}
      </p>
    </div>
  );
}

export function AsclepianRegionSelectFallback({
  orientation,
  bodyRegion,
  onRegionChange,
}: {
  orientation: AsclepianBodyOrientation;
  bodyRegion: string;
  onRegionChange: (regionId: string) => void;
}) {
  const regions = regionsForOrientation(orientation);
  return (
    <div className={styles.formSection}>
      <label className={styles.formLabel} htmlFor="atlas-region-fallback">
        Region (accessible placement)
      </label>
      <select
        id="atlas-region-fallback"
        className={styles.select}
        value={bodyRegion}
        onChange={(e) => onRegionChange(e.target.value)}
      >
        <option value="">Select body region…</option>
        {regions.map((r) => (
          <option key={r.id} value={r.id}>
            {r.label}
          </option>
        ))}
      </select>
    </div>
  );
}
