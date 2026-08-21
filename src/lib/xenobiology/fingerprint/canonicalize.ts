import { sortObjectKeys, normalizeUnicode } from "@/lib/xenobiology/fingerprint/normalize";
import type { CanonicalizeOptions } from "@/lib/xenobiology/fingerprint/types";

/** Keys in identity objects treated as unordered sets in schema v1. */
export const IDENTITY_V1_UNORDERED_ARRAY_KEYS = new Set([
  "traits",
  "symbionts",
  "habitatMarkers",
  "producers",
  "links",
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function canonicalizeMeasurement(value: unknown): unknown {
  if (!isPlainObject(value)) return value;
  if (typeof value.value !== "string" || typeof value.unit !== "string") return value;
  return {
    unit: normalizeUnicode(value.unit),
    value: normalizeUnicode(value.value),
  };
}

function canonicalizeValue(value: unknown, key: string | null, options: CanonicalizeOptions): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return normalizeUnicode(value);
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    throw new Error(
      `Identity numeric fields must use canonical measurement objects or decimal strings, not JSON numbers (key: ${key ?? "root"}).`,
    );
  }

  if (Array.isArray(value)) {
    const unordered =
      key !== null &&
      (options.unorderedArrayKeys?.has(key) ?? IDENTITY_V1_UNORDERED_ARRAY_KEYS.has(key));
    const canonicalItems = value.map((item, index) =>
      canonicalizeValue(item, key ? `${key}[${index}]` : null, options),
    );
    if (unordered) {
      const serialized = canonicalItems.map((item) => serializeCanonicalJson(item));
      serialized.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      return serialized.map((entry) => JSON.parse(entry) as unknown);
    }
    return canonicalItems;
  }

  if (isPlainObject(value)) {
    if (key !== null && (key === "bodyLength" || key.endsWith("Measurement"))) {
      return canonicalizeMeasurement(value);
    }
    if ("value" in value && "unit" in value && typeof value.value === "string") {
      return canonicalizeMeasurement(value);
    }

    const result: Record<string, unknown> = {};
    for (const childKey of sortObjectKeys(Object.keys(value))) {
      result[childKey] = canonicalizeValue(value[childKey], childKey, options);
    }
    return result;
  }

  throw new Error(`Unsupported identity value type at key ${key ?? "root"}.`);
}

export function canonicalizeIdentityValue(
  value: unknown,
  options: CanonicalizeOptions = {},
): unknown {
  return canonicalizeValue(value, null, options);
}

export function serializeCanonicalJson(value: unknown): string {
  return JSON.stringify(value);
}

export function canonicalizeEnvelope(envelope: {
  schema: string;
  entityType: string;
  identity: Record<string, unknown>;
}): Record<string, unknown> {
  const canonicalIdentity = canonicalizeIdentityValue(envelope.identity) as Record<string, unknown>;
  return {
    entityType: envelope.entityType,
    identity: canonicalIdentity,
    schema: envelope.schema,
  };
}
