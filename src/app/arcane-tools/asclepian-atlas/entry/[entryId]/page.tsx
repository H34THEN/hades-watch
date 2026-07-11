import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { AsclepianAtlasShell } from "@/components/arcane-tools/asclepian-atlas/AsclepianAtlasShell";
import { AsclepianEntryDetailClient } from "@/components/arcane-tools/asclepian-atlas/AsclepianEntryDetailClient";
import { requireApprovedAuth } from "@/lib/auth/session";
import { parseContextTags, parseMarkersFromEntry } from "@/lib/arcane-tools/asclepian-atlas/patterns";
import {
  getAsclepianAtlasEntryForUser,
  getOrCreateAsclepianAtlasSettings,
} from "@/lib/arcane-tools/asclepian-atlas/queries";
import type { AsclepianGlobalRatings } from "@/lib/arcane-tools/asclepian-atlas/types";

export async function generateMetadata() {
  return { title: "Entry // ASCLEPIAN ATLAS" };
}

export default async function AsclepianAtlasEntryPage({
  params,
}: {
  params: Promise<{ entryId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { entryId } = await params;
  const [entry, settings] = await Promise.all([
    getAsclepianAtlasEntryForUser(user.id, entryId),
    getOrCreateAsclepianAtlasSettings(user.id),
  ]);

  if (!entry) notFound();

  const detail = {
    id: entry.id,
    title: entry.title,
    checkInType: entry.checkInType,
    overallNotes: entry.overallNotes,
    markedForReview: entry.markedForReview,
    createdAt: entry.createdAt,
    contextTags: parseContextTags(entry),
    markers: parseMarkersFromEntry(entry),
    globalRatings: (entry.globalRatingsJson ?? {}) as AsclepianGlobalRatings,
  };

  return (
    <PageShell variant="dashboard" scanlines>
      <AsclepianAtlasShell lowStim={settings.lowStimulation} highContrast={settings.highContrast}>
        <AsclepianEntryDetailClient entry={detail} settings={settings} />
      </AsclepianAtlasShell>
    </PageShell>
  );
}
