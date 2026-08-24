import { catalogItems, catalogTraitGroup } from "@/lib/xenobiology/generation/catalogs/loader";
import { GENERATION_TARGETS, SCIENCE_MODES } from "@/lib/xenobiology/generation/constants";

export type GeneratorOptionGroup = {
  key: string;
  label: string;
  options: { id: string; label: string }[];
};

export function getSafeGeneratorOptions(): {
  targets: { id: string; label: string }[];
  scienceModes: { id: string; label: string }[];
  groups: GeneratorOptionGroup[];
} {
  return {
    targets: GENERATION_TARGETS.map((id) => ({ id, label: id.replace(/_/g, " ") })),
    scienceModes: SCIENCE_MODES.map((id) => ({ id, label: id })),
    groups: [
      { key: "gravityRegime", label: "Gravity regime", options: mapCatalog("gravity-regimes") },
      { key: "atmosphere", label: "Atmosphere", options: mapCatalog("atmospheres") },
      { key: "biomeArchetype", label: "Biome archetype", options: mapCatalog("biome-archetypes") },
      { key: "bodyPlan", label: "Body plan", options: mapCatalog("body-plans") },
      { key: "locomotion", label: "Locomotion", options: mapCatalog("locomotion") },
      { key: "trophicRole", label: "Trophic role", options: mapCatalog("trophic-roles") },
      { key: "metabolism", label: "Metabolism", options: mapCatalog("metabolisms") },
      { key: "producerStrategy", label: "Producer strategy", options: mapCatalog("producer-strategies") },
      { key: "sensory", label: "Sensory traits", options: catalogTraitGroup("sensory").map((i) => ({ id: i.id, label: i.label })) },
    ],
  };
}

function mapCatalog(key: string) {
  return catalogItems(key).map((i) => ({ id: i.id, label: i.label }));
}
