"use client";

import Link from "next/link";
import type { CirceColorStrandEntry } from "@/lib/circe/color-strands";
import { strandAccessibleLabel } from "@/lib/circe/color-strands";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

interface CirceColorBeadProps {
  entry: CirceColorStrandEntry;
  size?: "sm" | "md" | "lg";
  lowStim?: boolean;
}

export function CirceColorBead({ entry, size = "md", lowStim = false }: CirceColorBeadProps) {
  const hex = entry.colorHex ?? "#4A5568";
  const intensity = entry.intensity ?? 0;
  const sizeClass = size === "sm" ? styles.beadSm : size === "lg" ? styles.beadLg : styles.beadMd;
  const borderW = intensity >= 8 ? 3 : intensity >= 5 ? 2 : 1;

  return (
    <Link
      href={`/arcane-tools/circe/review/${entry.id}`}
      className={cn(styles.beadLink, sizeClass, !lowStim && styles.beadGlow)}
      style={{
        backgroundColor: hex,
        borderWidth: borderW,
      }}
      title={strandAccessibleLabel(entry)}
      aria-label={strandAccessibleLabel(entry)}
    />
  );
}

interface CirceStrandTimelineProps {
  entries: CirceColorStrandEntry[];
  lowStim?: boolean;
  layout?: "horizontal" | "wrap";
}

export function CirceStrandTimeline({ entries, lowStim = false, layout = "wrap" }: CirceStrandTimelineProps) {
  const colored = entries.filter((e) => e.colorHex);
  if (colored.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No color signals in this range. Quiet records are allowed.</p>
    );
  }

  return (
    <div className={layout === "horizontal" ? styles.strandRow : styles.strandWrap}>
      {colored.map((e) => (
        <CirceColorBead key={e.id} entry={e} lowStim={lowStim} />
      ))}
    </div>
  );
}
