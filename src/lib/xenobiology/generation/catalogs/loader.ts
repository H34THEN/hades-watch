import { readFileSync, existsSync } from "fs";
import { createHash } from "crypto";
import { join } from "path";

export type CatalogItem = {
  id: string;
  label: string;
  weight: number;
  [key: string]: unknown;
};

export type CatalogFile = {
  version: string;
  items?: CatalogItem[];
  sensory?: CatalogItem[];
  microhabitats?: CatalogItem[];
  pigments?: CatalogItem[];
  interactions?: CatalogItem[];
};

const CATALOG_ROOT = join(process.cwd(), "integration/xenobiology/generation/catalogs");

const CATALOG_FILES = [
  "atmospheres.v1.json",
  "solvents.v1.json",
  "stellar-regimes.v1.json",
  "gravity-regimes.v1.json",
  "biome-archetypes.v1.json",
  "body-plans.v1.json",
  "locomotion.v1.json",
  "metabolisms.v1.json",
  "producer-strategies.v1.json",
  "trophic-roles.v1.json",
  "traits.v1.json",
] as const;

let cached: Map<string, CatalogFile> | null = null;

function loadCatalogFile(name: string): CatalogFile {
  const path = join(CATALOG_ROOT, name);
  if (!existsSync(path)) {
    throw new Error(`Missing generation catalog: ${name}`);
  }
  return JSON.parse(readFileSync(path, "utf8")) as CatalogFile;
}

export function getGenerationCatalogs(): Map<string, CatalogFile> {
  if (cached) return cached;
  cached = new Map();
  for (const file of CATALOG_FILES) {
    cached.set(file.replace(".v1.json", ""), loadCatalogFile(file));
  }
  return cached;
}

export function catalogItems(key: string): CatalogItem[] {
  const catalog = getGenerationCatalogs().get(key);
  if (!catalog) return [];
  if (catalog.items) return catalog.items;
  return [];
}

export function catalogTraitGroup(group: "sensory" | "microhabitats" | "pigments" | "interactions"): CatalogItem[] {
  const traits = getGenerationCatalogs().get("traits");
  return traits?.[group] ?? [];
}

export function catalogManifestChecksums(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const file of CATALOG_FILES) {
    const path = join(CATALOG_ROOT, file);
    const body = readFileSync(path);
    out[file.replace(".v1.json", "")] = createHash("sha256").update(body).digest("hex");
  }
  return out;
}

export function catalogVersions(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, catalog] of getGenerationCatalogs()) {
    out[key] = catalog.version;
  }
  return out;
}
