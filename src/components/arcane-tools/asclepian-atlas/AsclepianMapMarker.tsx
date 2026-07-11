import { markerTypeDef } from "@/lib/arcane-tools/asclepian-atlas/marker-types";
import type { AsclepianMarker } from "@/lib/arcane-tools/asclepian-atlas/types";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { cn } from "@/lib/utils";

const COLOR_CLASS: Record<string, string> = {
  "atlas-pomegranate": styles.colorPomegranate,
  "atlas-bronze": styles.colorBronze,
  "atlas-green": styles.colorGreen,
  "atlas-violet": styles.colorViolet,
  "atlas-bone": styles.colorBone,
};

const SHAPE_CLASS: Record<string, string> = {
  circle: styles.markerCircle,
  diamond: styles.markerDiamond,
  square: styles.markerSquare,
  triangle: styles.markerTriangle,
  hex: styles.markerHex,
};

export function AsclepianMapMarker({
  marker,
  index,
  shapeMode,
  onSelect,
  selected,
}: {
  marker: AsclepianMarker;
  index: number;
  shapeMode: "color_and_shape" | "shape_first" | "plain";
  onSelect?: () => void;
  selected?: boolean;
}) {
  const def = markerTypeDef(marker.markerType);
  const colorClass = shapeMode === "plain" ? styles.colorBone : COLOR_CLASS[def?.suggestedColorToken ?? "atlas-bone"];
  const shapeClass = shapeMode === "color_and_shape" || shapeMode === "shape_first"
    ? SHAPE_CLASS[def?.suggestedShape ?? "circle"]
    : styles.markerCircle;

  if (marker.xPercent === undefined || marker.yPercent === undefined) return null;

  return (
    <button
      type="button"
      className={cn(
        styles.markerDot,
        colorClass,
        shapeClass,
        selected && "ring-2 ring-primary ring-offset-1",
      )}
      style={{ left: `${marker.xPercent}%`, top: `${marker.yPercent}%` }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      aria-label={`Marker ${index + 1}: ${def?.label ?? marker.markerType}, intensity ${marker.intensity}`}
      title={`${def?.label ?? marker.markerType} (${marker.intensity})`}
    >
      {shapeMode !== "plain" ? index + 1 : "•"}
    </button>
  );
}
