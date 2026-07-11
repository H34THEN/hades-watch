import type { AsclepianAtlasEntry } from "@/generated/prisma/client";
import { checkInTypeLabel } from "@/lib/arcane-tools/asclepian-atlas/check-in-types";
import { bodyRegionLabel } from "@/lib/arcane-tools/asclepian-atlas/body-regions";
import { markerTypeLabel } from "@/lib/arcane-tools/asclepian-atlas/marker-types";
import { ATLAS_SAFETY_COPY } from "@/lib/arcane-tools/asclepian-atlas/safety";
import type { AsclepianGlobalRatings, AsclepianMarker } from "@/lib/arcane-tools/asclepian-atlas/types";

function formatRating(label: string, value?: number): string {
  return value !== undefined && value !== null ? `${label}: ${value}` : `${label}: —`;
}

export function exportAsclepianAtlasEntryMarkdown(entry: AsclepianAtlasEntry): string {
  const markers = (Array.isArray(entry.markersJson) ? entry.markersJson : []) as AsclepianMarker[];
  const contextTags = Array.isArray(entry.contextTagsJson)
    ? (entry.contextTagsJson as string[]).join(", ")
    : "—";
  const ratings = (entry.globalRatingsJson ?? {}) as AsclepianGlobalRatings;
  const date = entry.createdAt.toLocaleString();

  const markerBlocks = markers
    .map((m, i) => {
      const lines = [
        `### Marker ${i + 1} — ${markerTypeLabel(m.markerType)}`,
        "",
        `- Orientation: ${m.orientation}`,
        `- Region: ${bodyRegionLabel(m.bodyRegion)}`,
        m.bodySubregion ? `- Subregion: ${m.bodySubregion}` : null,
        m.side ? `- Side: ${m.side}` : null,
        `- Intensity: ${m.intensity}`,
        m.duration ? `- Duration: ${m.duration.replace(/_/g, " ")}` : null,
        m.frequency ? `- Frequency: ${m.frequency.replace(/_/g, " ")}` : null,
        m.changeSinceLast ? `- Change Since Last: ${m.changeSinceLast.replace(/_/g, " ")}` : null,
        m.mobilityImpact !== undefined ? `- Mobility Impact: ${m.mobilityImpact}` : null,
        m.sensoryImpact !== undefined ? `- Sensory Impact: ${m.sensoryImpact}` : null,
        m.emotionalImpact !== undefined ? `- Emotional Impact: ${m.emotionalImpact}` : null,
        m.confidence ? `- Confidence: ${m.confidence}` : null,
        m.notes ? `- Notes: ${m.notes}` : null,
      ].filter(Boolean);
      return lines.join("\n");
    })
    .join("\n\n");

  return `# ASCLEPIAN ATLAS Entry

**Date:** ${date}
**Check-In Type:** ${checkInTypeLabel(entry.checkInType)}
**Title:** ${entry.title ?? "—"}
**Marked for Review:** ${entry.markedForReview ? "yes" : "no"}

> ${ATLAS_SAFETY_COPY.exportFooter}

## Global Ratings

- ${formatRating("Overall Pain", ratings.overallPain)}
- ${formatRating("Overall Energy", ratings.overallEnergy)}
- ${formatRating("Overall Mobility", ratings.overallMobility)}
- ${formatRating("Overall Stress", ratings.overallStress)}
- ${formatRating("Overall Sensory Load", ratings.overallSensoryLoad)}
- ${formatRating("Overall Sleep Quality", ratings.overallSleepQuality)}

## Context Tags

${contextTags || "—"}

## Body Markers

${markerBlocks || "No markers recorded."}

## Overall Notes

${entry.overallNotes?.trim() || "—"}
`;
}

export function buildCirceEchoDraft(entry: AsclepianAtlasEntry): {
  note: string;
  bodyAreas: string[];
  tags: string[];
} {
  const markers = (Array.isArray(entry.markersJson) ? entry.markersJson : []) as AsclepianMarker[];
  const bodyAreas = [...new Set(markers.map((m) => bodyRegionLabel(m.bodyRegion)))];
  const tags = Array.isArray(entry.contextTagsJson) ? (entry.contextTagsJson as string[]) : [];
  const summary = markers
    .slice(0, 5)
    .map((m) => `${bodyRegionLabel(m.bodyRegion)}: ${markerTypeLabel(m.markerType)} (${m.intensity}/10)`)
    .join("; ");

  const note = [
    "ASCLEPIAN ATLAS echo draft — body observations only, not diagnosis.",
    entry.overallNotes?.trim() ?? "",
    summary ? `Marked areas: ${summary}.` : "",
    "You may edit this before saving in CIRCE.",
  ]
    .filter(Boolean)
    .join("\n\n");

  return { note, bodyAreas, tags };
}
