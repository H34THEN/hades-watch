import type { XenobiologyEntityType } from "@/lib/xenobiology/types";
import type { PublicCanonicalName, PublicNameHistoryEntry } from "@/lib/xenobiology/naming/types";
import type { DiscovererPublicDisplay } from "@/lib/xenobiology/discoverer-display";
import type { PublicCompendiumCard } from "@/lib/xenobiology/compendium/queries";

/** Public-safe discoverer identity — never includes email or internal account IDs. */
export type PublicDiscovererView = {
  displayName: string;
  profileHref: string | null;
};

export function toPublicDiscovererView(
  discoverer: DiscovererPublicDisplay | null | undefined,
): PublicDiscovererView | null {
  if (!discoverer) return null;
  return {
    displayName: discoverer.displayName,
    profileHref: discoverer.profileHref,
  };
}

export type PublicScientificField = {
  label: string;
  value: string;
};

const LABEL_MAP: Record<string, string> = {
  speciesKey: "Species key",
  entityKey: "Entity key",
  worldKey: "World key",
  cladeKey: "Clade key",
  environmentKey: "Environment key",
  bodyPlan: "Body plan",
  metabolism: "Metabolism",
  primaryProduction: "Primary production",
  morphology: "Morphology",
  substrate: "Substrate",
  atmosphere: "Atmosphere",
  energyFlow: "Energy flow",
  starClass: "Star class",
  geology: "Geology",
  biosphere: "Biosphere",
  traits: "Traits",
  habitatMarkers: "Habitat markers",
  producers: "Producers",
  links: "Ecological links",
  interactionMarkers: "Interaction markers",
  lineage: "Lineage",
  bodyLength: "Body length",
};

function formatIdentityValue(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value).replace(/_/g, " ");
  }
  if (Array.isArray(value)) {
    const parts = value
      .map((item) => formatIdentityValue(item))
      .filter((item): item is string => Boolean(item));
    return parts.length ? parts.join(", ") : null;
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("value" in record && "unit" in record) {
      return `${String(record.value)} ${String(record.unit).replace(/_/g, " ")}`;
    }
    try {
      return JSON.stringify(value);
    } catch {
      return null;
    }
  }
  return null;
}

/** Human-readable scientific profile from sealed public identity payload only. */
export function buildPublicScientificProfile(
  entityType: XenobiologyEntityType,
  identityPayload: Record<string, unknown> | null | undefined,
): PublicScientificField[] {
  if (!identityPayload || typeof identityPayload !== "object") return [];

  const preferredOrder = preferredFieldsForType(entityType);
  const fields: PublicScientificField[] = [];
  const seen = new Set<string>();

  for (const key of preferredOrder) {
    if (!(key in identityPayload)) continue;
    const formatted = formatIdentityValue(identityPayload[key]);
    if (!formatted) continue;
    fields.push({ label: LABEL_MAP[key] ?? humanizeKey(key), value: formatted });
    seen.add(key);
  }

  for (const [key, raw] of Object.entries(identityPayload)) {
    if (seen.has(key)) continue;
    if (key === "schema" || key.toLowerCase().includes("secret")) continue;
    const formatted = formatIdentityValue(raw);
    if (!formatted) continue;
    fields.push({ label: LABEL_MAP[key] ?? humanizeKey(key), value: formatted });
  }

  return fields;
}

function preferredFieldsForType(entityType: XenobiologyEntityType): string[] {
  switch (entityType) {
    case "fauna":
      return ["speciesKey", "bodyPlan", "metabolism", "habitatMarkers", "traits", "bodyLength"];
    case "flora":
      return ["speciesKey", "primaryProduction", "morphology", "substrate", "traits"];
    case "biome":
      return ["entityKey", "atmosphere", "energyFlow", "substrate", "habitatMarkers"];
    case "planet":
      return ["worldKey", "atmosphere", "starClass", "geology", "biosphere"];
    case "ecosystem":
      return ["environmentKey", "producers", "links", "interactionMarkers"];
    case "clade":
      return ["cladeKey", "lineage", "traits"];
    default:
      return [];
  }
}

function humanizeKey(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

export type PublicProvenanceView = {
  synthesis: string;
  identity: string;
  assistance: string;
  assistanceNote: string;
  publication: string;
  discovery: string;
  advanced: { label: string; value: string }[];
};

export function buildPublicProvenanceView(input: {
  generationRecipeHash: string | null;
  identitySchemaVersion: string;
  fullFingerprint: string;
  displayFingerprint: string;
  discoverySource: string;
  registeredAt: Date;
  publishedAt: Date | null;
  discoverer: PublicDiscovererView | null;
}): PublicProvenanceView {
  const hasRecipe = Boolean(input.generationRecipeHash);
  return {
    synthesis: hasRecipe
      ? "Deterministic synthesis lineage recorded"
      : "Sealed identity (manual or imported workshop record)",
    identity: "Deterministically sealed",
    assistance:
      "Not disclosed in public archive",
    assistanceNote:
      "EID0LON consultation is a private workshop concern. The public record does not claim AI authorship of sealed identity.",
    publication: input.publishedAt
      ? `Published ${input.publishedAt.toLocaleString()}`
      : "Active public observation",
    discovery: input.discoverer
      ? `First discoverer ${input.discoverer.displayName} · registered ${input.registeredAt.toLocaleString()} · ${input.discoverySource.replace(/_/g, " ")}`
      : `Registered ${input.registeredAt.toLocaleString()} · ${input.discoverySource.replace(/_/g, " ")}`,
    advanced: [
      { label: "Display fingerprint", value: input.displayFingerprint },
      { label: "Full fingerprint (SHA-256)", value: input.fullFingerprint },
      { label: "Identity schema", value: input.identitySchemaVersion },
      ...(input.generationRecipeHash
        ? [{ label: "Generation recipe hash", value: input.generationRecipeHash }]
        : []),
    ],
  };
}

export const SCIENCE_LEDGER_LEGEND = [
  {
    id: "GROUNDED",
    label: "Grounded",
    meaning: "Consistent with well-established physical or biological constraints.",
  },
  {
    id: "PLAUSIBLE",
    label: "Plausible",
    meaning: "Reasonable under stated environmental assumptions without major contradiction.",
  },
  {
    id: "SPECULATIVE",
    label: "Speculative",
    meaning: "Extends beyond firmly evidenced biology; still internally coherent for the archive.",
  },
  {
    id: "EXOTIC",
    label: "Exotic",
    meaning: "Requires unusual physics, chemistry, or biology relative to Earth baselines.",
  },
  {
    id: "CONFLICT",
    label: "Conflict",
    meaning: "Traits or assumptions pull against each other and deserve scrutiny.",
  },
] as const;

export type PublicDossierOwnerActions = {
  privateRecordId: string | null;
  canManageNaming: boolean;
  registryEntryId: string;
};

export type PublicCompendiumCardView = {
  publicationId: string;
  href: string;
  entityType: XenobiologyEntityType;
  entityLabel: string;
  headline: string;
  observationTitle: string;
  summary: string | null;
  namingState: PublicCanonicalName["publicState"];
  namingLabel: string;
  discoverer: PublicDiscovererView | null;
  publishedAtLabel: string;
  displayFingerprint: string;
  discoverySourceLabel: string;
};

export function toPublicCompendiumCardView(item: PublicCompendiumCard): PublicCompendiumCardView {
  const named = item.canonical.publicState === "named" && item.canonical.commonName;
  return {
    publicationId: item.publicationId,
    href: `/compendium/specimen/${item.fullFingerprint}`,
    entityType: item.entityType,
    entityLabel: item.entityType.replace(/_/g, " "),
    headline: named ? item.canonical.commonName! : "Unnamed Signal",
    observationTitle: item.publicTitle,
    summary: item.publicSummary,
    namingState: item.canonical.publicState,
    namingLabel:
      item.canonical.publicState === "named"
        ? "Canonical"
        : item.canonical.publicState === "pending_review"
          ? "Naming pending"
          : "Unnamed",
    discoverer: toPublicDiscovererView(item.firstDiscoverer),
    publishedAtLabel: item.publishedAt.toLocaleDateString(),
    displayFingerprint: item.displayFingerprint,
    discoverySourceLabel: item.discoverySource.replace(/_/g, " "),
  };
}

export type PublicNameHistoryView = PublicNameHistoryEntry;
