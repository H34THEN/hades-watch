import { z } from "zod";
import type { XenobiologyDiscoverySource, XenobiologyEntityType } from "@/lib/xenobiology/types";

export const XENOBIology_RECORD_TITLE_MIN = 1;
export const XENOBIology_RECORD_TITLE_MAX = 160;
export const XENOBIology_FIELD_NOTES_MAX = 50_000;
export const XENOBIology_IDENTITY_PAYLOAD_MAX_BYTES = 256 * 1024;

const entityTypeSchema = z.enum(["fauna", "flora", "biome", "planet", "ecosystem", "clade"]);

const discoverySourceSchema = z.enum(["workshop", "field_encounter"]);

export const xenobiologyRecordInputSchema = z.object({
  entityType: entityTypeSchema,
  title: z
    .string()
    .trim()
    .min(XENOBIology_RECORD_TITLE_MIN, "Title is required.")
    .max(XENOBIology_RECORD_TITLE_MAX, `Title must be at most ${XENOBIology_RECORD_TITLE_MAX} characters.`),
  fieldNotes: z
    .string()
    .max(XENOBIology_FIELD_NOTES_MAX, `Field notes must be at most ${XENOBIology_FIELD_NOTES_MAX} characters.`),
  discoverySource: discoverySourceSchema.default("workshop"),
});

export type XenobiologyRecordInput = z.infer<typeof xenobiologyRecordInputSchema>;

export function sanitizeRecordTitle(title: string): string {
  return title.trim().slice(0, XENOBIology_RECORD_TITLE_MAX);
}

export function assertIdentityPayloadSize(payload: unknown): void {
  if (payload === null || payload === undefined) return;
  const serialized = JSON.stringify(payload);
  const bytes = Buffer.byteLength(serialized, "utf8");
  if (bytes > XENOBIology_IDENTITY_PAYLOAD_MAX_BYTES) {
    throw new Error(`Identity payload exceeds ${XENOBIology_IDENTITY_PAYLOAD_MAX_BYTES} bytes.`);
  }
}

export function parseEntityType(value: string): XenobiologyEntityType | null {
  const parsed = entityTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function parseDiscoverySource(value: string): XenobiologyDiscoverySource | null {
  const parsed = discoverySourceSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
