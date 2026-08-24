import { z } from "zod";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

const stableId = z
  .string()
  .trim()
  .min(1, "Stable identifier is required.")
  .max(64)
  .regex(/^[a-z0-9_]+$/, "Use lowercase letters, numbers, and underscores only.");

const traitList = z.array(stableId).max(32).optional();

const measurementSchema = z
  .object({
    value: z.string().trim().min(1).max(32).regex(/^[0-9]+$/),
    unit: stableId,
  })
  .optional();

const baseFields = {
  entityKey: stableId,
};

export const faunaIdentityFieldsSchema = z.object({
  ...baseFields,
  bodyPlan: stableId,
  metabolism: stableId,
  traits: traitList,
  habitatMarkers: traitList,
  bodyLength: measurementSchema,
});

export const floraIdentityFieldsSchema = z.object({
  ...baseFields,
  primaryProduction: stableId,
  morphology: stableId.optional(),
  substrate: stableId.optional(),
  traits: traitList,
});

export const biomeIdentityFieldsSchema = z.object({
  ...baseFields,
  atmosphere: stableId.optional(),
  energyFlow: stableId.optional(),
  substrate: stableId.optional(),
  habitatMarkers: traitList,
});

export const planetIdentityFieldsSchema = z.object({
  worldKey: stableId,
  atmosphere: stableId,
  starClass: stableId.optional(),
  geology: stableId.optional(),
  biosphere: stableId.optional(),
});

export const ecosystemIdentityFieldsSchema = z.object({
  ...baseFields,
  environmentKey: stableId,
  producers: traitList,
  links: traitList,
  interactionMarkers: traitList,
});

export const cladeIdentityFieldsSchema = z.object({
  cladeKey: stableId,
  lineage: z.array(stableId).min(1).max(64),
  traits: traitList,
});

export type FaunaIdentityFields = z.infer<typeof faunaIdentityFieldsSchema>;
export type FloraIdentityFields = z.infer<typeof floraIdentityFieldsSchema>;
export type BiomeIdentityFields = z.infer<typeof biomeIdentityFieldsSchema>;
export type PlanetIdentityFields = z.infer<typeof planetIdentityFieldsSchema>;
export type EcosystemIdentityFields = z.infer<typeof ecosystemIdentityFieldsSchema>;
export type CladeIdentityFields = z.infer<typeof cladeIdentityFieldsSchema>;

export type IdentityEditorFields =
  | FaunaIdentityFields
  | FloraIdentityFields
  | BiomeIdentityFields
  | PlanetIdentityFields
  | EcosystemIdentityFields
  | CladeIdentityFields;

function stripEmptyArrays(payload: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (Array.isArray(value) && value.length === 0) continue;
    if (value === undefined || value === null || value === "") continue;
    result[key] = value;
  }
  return result;
}

export function parseIdentityEditorFields(
  entityType: XenobiologyEntityType,
  raw: unknown,
): { ok: true; fields: IdentityEditorFields; identity: Record<string, unknown> } | { ok: false; error: string } {
  switch (entityType) {
    case "fauna": {
      const parsed = faunaIdentityFieldsSchema.safeParse(raw);
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid fauna identity." };
      return {
        ok: true,
        fields: parsed.data,
        identity: stripEmptyArrays({
          speciesKey: parsed.data.entityKey,
          bodyPlan: parsed.data.bodyPlan,
          metabolism: parsed.data.metabolism,
          traits: parsed.data.traits,
          habitatMarkers: parsed.data.habitatMarkers,
          bodyLength: parsed.data.bodyLength,
        }),
      };
    }
    case "flora": {
      const parsed = floraIdentityFieldsSchema.safeParse(raw);
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid flora identity." };
      return {
        ok: true,
        fields: parsed.data,
        identity: stripEmptyArrays({
          speciesKey: parsed.data.entityKey,
          primaryProduction: parsed.data.primaryProduction,
          morphology: parsed.data.morphology,
          substrate: parsed.data.substrate,
          traits: parsed.data.traits,
        }),
      };
    }
    case "biome": {
      const parsed = biomeIdentityFieldsSchema.safeParse(raw);
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid biome identity." };
      return {
        ok: true,
        fields: parsed.data,
        identity: stripEmptyArrays({
          biomeKey: parsed.data.entityKey,
          atmosphere: parsed.data.atmosphere,
          energyFlow: parsed.data.energyFlow,
          substrate: parsed.data.substrate,
          habitatMarkers: parsed.data.habitatMarkers,
        }),
      };
    }
    case "planet": {
      const parsed = planetIdentityFieldsSchema.safeParse(raw);
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid planet identity." };
      return {
        ok: true,
        fields: parsed.data,
        identity: stripEmptyArrays({
          worldKey: parsed.data.worldKey,
          atmosphere: parsed.data.atmosphere,
          starClass: parsed.data.starClass,
          geology: parsed.data.geology,
          biosphere: parsed.data.biosphere,
        }),
      };
    }
    case "ecosystem": {
      const parsed = ecosystemIdentityFieldsSchema.safeParse(raw);
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid ecosystem identity." };
      return {
        ok: true,
        fields: parsed.data,
        identity: stripEmptyArrays({
          ecosystemKey: parsed.data.entityKey,
          environmentKey: parsed.data.environmentKey,
          producers: parsed.data.producers,
          links: parsed.data.links,
          interactionMarkers: parsed.data.interactionMarkers,
        }),
      };
    }
    case "clade": {
      const parsed = cladeIdentityFieldsSchema.safeParse(raw);
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid clade identity." };
      return {
        ok: true,
        fields: parsed.data,
        identity: stripEmptyArrays({
          cladeKey: parsed.data.cladeKey,
          lineage: parsed.data.lineage,
          traits: parsed.data.traits,
        }),
      };
    }
    default:
      return { ok: false, error: "Unsupported entity type." };
  }
}

export function identityPayloadToEditorDefaults(
  entityType: XenobiologyEntityType,
  payload: Record<string, unknown> | null,
): Record<string, string> {
  if (!payload) return { entityKey: "" };
  switch (entityType) {
    case "fauna":
      return {
        entityKey: String(payload.speciesKey ?? ""),
        bodyPlan: String(payload.bodyPlan ?? ""),
        metabolism: String(payload.metabolism ?? ""),
        traits: Array.isArray(payload.traits) ? payload.traits.join(", ") : "",
        habitatMarkers: Array.isArray(payload.habitatMarkers) ? payload.habitatMarkers.join(", ") : "",
      };
    case "flora":
      return {
        entityKey: String(payload.speciesKey ?? ""),
        primaryProduction: String(payload.primaryProduction ?? ""),
        morphology: String(payload.morphology ?? ""),
        substrate: String(payload.substrate ?? ""),
        traits: Array.isArray(payload.traits) ? payload.traits.join(", ") : "",
      };
    case "biome":
      return {
        entityKey: String(payload.biomeKey ?? ""),
        atmosphere: String(payload.atmosphere ?? ""),
        energyFlow: String(payload.energyFlow ?? ""),
        substrate: String(payload.substrate ?? ""),
        habitatMarkers: Array.isArray(payload.habitatMarkers) ? payload.habitatMarkers.join(", ") : "",
      };
    case "planet":
      return {
        worldKey: String(payload.worldKey ?? ""),
        atmosphere: String(payload.atmosphere ?? ""),
        starClass: String(payload.starClass ?? ""),
        geology: String(payload.geology ?? ""),
        biosphere: String(payload.biosphere ?? ""),
      };
    case "ecosystem":
      return {
        entityKey: String(payload.ecosystemKey ?? ""),
        environmentKey: String(payload.environmentKey ?? ""),
        producers: Array.isArray(payload.producers) ? payload.producers.join(", ") : "",
        links: Array.isArray(payload.links) ? payload.links.join(", ") : "",
        interactionMarkers: Array.isArray(payload.interactionMarkers)
          ? payload.interactionMarkers.join(", ")
          : "",
      };
    case "clade":
      return {
        cladeKey: String(payload.cladeKey ?? ""),
        lineage: Array.isArray(payload.lineage) ? payload.lineage.join(", ") : "",
        traits: Array.isArray(payload.traits) ? payload.traits.join(", ") : "",
      };
    default:
      return {};
  }
}

export function parseTraitInput(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseLineageInput(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
