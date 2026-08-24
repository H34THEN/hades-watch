import type { XenobiologyCategoryDefinition, XenobiologyEntityType } from "@/lib/xenobiology/types";

export const XENOBIology_CATEGORIES: XenobiologyCategoryDefinition[] = [
  {
    slug: "fauna",
    label: "Fauna",
    singularLabel: "Fauna record",
    description:
      "Organisms, body plans, adaptations, behavior, and ecological roles.",
    route: "/compendium/fauna",
    icon: "microscope",
  },
  {
    slug: "flora",
    label: "Flora",
    singularLabel: "Flora record",
    description:
      "Photosynthetic, chemosynthetic, sessile, mobile, and unfamiliar primary producers.",
    route: "/compendium/flora",
    icon: "leaf",
  },
  {
    slug: "biome",
    label: "Biomes",
    singularLabel: "Biome record",
    description:
      "Environmental regions defined by climate, chemistry, geology, energy flow, and biological communities.",
    route: "/compendium/biomes",
    icon: "mountain",
  },
  {
    slug: "planet",
    label: "Planets",
    singularLabel: "Planet record",
    description:
      "World-scale environments, atmospheric systems, geology, orbital context, and biosphere structure.",
    route: "/compendium/planets",
    icon: "globe",
  },
  {
    slug: "ecosystem",
    label: "Ecosystems",
    singularLabel: "Ecosystem record",
    description:
      "Food webs, resource flows, symbioses, competition, predation, and environmental relationships.",
    route: "/compendium/ecosystems",
    icon: "network",
  },
  {
    slug: "clade",
    label: "Clades",
    singularLabel: "Clade record",
    description:
      "Evolutionary lineages and the relationships between organisms across shared ancestry.",
    route: "/compendium/clades",
    icon: "git-branch",
  },
];

const ROUTE_TO_SLUG: Record<string, XenobiologyEntityType> = {
  fauna: "fauna",
  flora: "flora",
  biomes: "biome",
  planets: "planet",
  ecosystems: "ecosystem",
  clades: "clade",
};

export function getCategoryByRouteSegment(segment: string): XenobiologyCategoryDefinition | undefined {
  const slug = ROUTE_TO_SLUG[segment];
  if (!slug) return undefined;
  return XENOBIology_CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryBySlug(slug: XenobiologyEntityType): XenobiologyCategoryDefinition | undefined {
  return XENOBIology_CATEGORIES.find((c) => c.slug === slug);
}

export const XENOBIology_CATEGORY_ROUTE_SEGMENTS = Object.keys(ROUTE_TO_SLUG);
