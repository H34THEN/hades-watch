import type { BiomeContext, OrganismDossier, PlanetContext, EcologicalGraph } from "@/lib/xenobiology/generation/types";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

export function toIdentityCandidate(
  entityType: XenobiologyEntityType,
  source: PlanetContext | BiomeContext | OrganismDossier | EcologicalGraph | { lineage: string[]; traits: string[] },
  planet?: PlanetContext,
  biome?: BiomeContext,
): Record<string, unknown> {
  switch (entityType) {
    case "planet": {
      const p = source as PlanetContext;
      return {
        worldKey: p.worldKey,
        atmosphere: p.atmosphere,
        starClass: p.starClass,
        geology: p.geology,
        biosphere: p.biosphereMaturity,
      };
    }
    case "biome": {
      const b = source as BiomeContext;
      return {
        entityKey: b.biomeKey,
        atmosphere: planet?.atmosphere,
        energyFlow: b.productivity,
        substrate: b.substrate,
        habitatMarkers: b.microhabitats.slice(0, 8),
      };
    }
    case "flora": {
      const o = source as OrganismDossier;
      return {
        entityKey: o.designation.replace(/[^a-z0-9_]/gi, "_").toLowerCase().slice(0, 64),
        primaryProduction: o.producerStrategy ?? "producer_photosynthetic",
        morphology: o.morphology.architecture ?? "morph_mat",
        substrate: biome?.substrate,
        traits: o.adaptations.slice(0, 16).map((t) => t.replace("adaptation_", "")),
      };
    }
    case "fauna": {
      const o = source as OrganismDossier;
      return {
        speciesKey: o.designation.replace(/[^a-z0-9_]/gi, "_").toLowerCase().slice(0, 64),
        bodyPlan: String(o.morphology.bodyPlan ?? "body_bilateral"),
        metabolism: o.metabolism,
        traits: [...o.adaptations, ...o.sensorySystems].slice(0, 16).map((t) => t.replace(/^(adaptation_|sense_)/, "")),
        habitatMarkers: biome?.microhabitats?.slice(0, 8),
      };
    }
    case "ecosystem": {
      const graph = source as EcologicalGraph;
      return {
        entityKey: `ecosystem_${graph.nodes.length}`,
        environmentKey: biome?.biomeKey ?? planet?.worldKey ?? "env_generated",
        producers: graph.nodes.filter((n) => n.trophicLevel <= 1).map((n) => n.id),
        links: graph.edges.map((e) => e.interaction.replace("interaction_", "")),
        interactionMarkers: graph.edges.map((e) => `${e.from}_${e.to}`).slice(0, 16),
      };
    }
    case "clade": {
      const c = source as { lineage: string[]; traits: string[] };
      return {
        cladeKey: c.lineage[0]?.replace(/[^a-z0-9_]/gi, "_").toLowerCase().slice(0, 64) ?? "clade_root",
        lineage: c.lineage.map((l) => l.replace(/[^a-z0-9_]/gi, "_").toLowerCase()).slice(0, 32),
        traits: c.traits.map((t) => t.replace(/[^a-z0-9_]/gi, "_").toLowerCase()).slice(0, 16),
      };
    }
    default:
      return {};
  }
}
