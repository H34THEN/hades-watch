import type { BiomeContext, OrganismDossier, PlanetContext } from "@/lib/xenobiology/generation/types";
import { VISUALIZATION_PROMPT_SCHEMA } from "@/lib/xenobiology/generation/constants";

export function buildVisualizationPacket(
  planet: PlanetContext,
  biome?: BiomeContext,
  organism?: OrganismDossier,
): Record<string, unknown> {
  const envSummary = `${planet.atmosphere} atmosphere, ${planet.gravity} gravity, ${planet.solvent} solvent`;
  const organismDesc = organism
    ? `${organism.morphology.bodyPlan ?? organism.morphology.architecture}, ${organism.locomotion.join(", ")}, ${organism.coloration}`
    : "environmental study";

  return {
    schema: VISUALIZATION_PROMPT_SCHEMA,
    fieldSketch: {
      title: "Standard Xenobiologist Field Sketch",
      prompt: `Scientific field notebook illustration of ${organismDesc} in ${biome?.archetype ?? "alien environment"}. Confident observational linework, partial shading, anatomical details, natural-history illustration style. Environment: ${envSummary}. No text baked into image. No fantasy parchment.`,
      negative: ["no earth animal head transplant", "no humanoid unless generated", "no clothing", "no random extra limbs"],
    },
    specimenPlate: {
      prompt: `Neutral anatomical specimen plate of ${organismDesc}. Scientific illustration, neutral background, morphology and appendage arrangement clearly shown.`,
    },
    environmentalPlate: {
      prompt: `Environmental plate showing ${biome?.archetype ?? "biome"} under ${planet.starClass} illumination. ${envSummary}.`,
    },
    detailStudy: {
      prompt: `Detail study of distinctive adaptation: ${organism?.adaptations[0] ?? "environmental feature"}.`,
    },
    scaleReference: {
      prompt: `Scale reference presentation of ${organismDesc} with neutral measurement marks, no human figure required.`,
    },
  };
}
