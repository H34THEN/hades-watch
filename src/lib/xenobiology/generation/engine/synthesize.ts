import {
  catalogItems,
  catalogTraitGroup,
} from "@/lib/xenobiology/generation/catalogs/loader";
import { GENERATOR_VERSION } from "@/lib/xenobiology/generation/constants";
import { hashGenerationRecipe, isLocked, type GenerationRecipeBody } from "@/lib/xenobiology/generation/recipe";
import { openStream } from "@/lib/xenobiology/generation/random/streams";
import { weightedChoice, pickManyUnique } from "@/lib/xenobiology/generation/random/weighted-choice";
import type {
  BiomeContext,
  EcologicalGraph,
  GenerationResultV1,
  OrganismDossier,
  PlanetContext,
  PlausibilityEntry,
  RationaleEntry,
} from "@/lib/xenobiology/generation/types";
import { buildVisualizationPacket } from "@/lib/xenobiology/generation/visualization/prompts";
import { toIdentityCandidate } from "@/lib/xenobiology/generation/identity/to-identity-candidate";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

function entityKey(seed: string, suffix: string): string {
  const base = `${seed}_${suffix}`.replace(/[^a-z0-9_]/gi, "_").toLowerCase().slice(0, 48);
  return base.replace(/^_+|_+$/g, "") || "gen_specimen";
}

function workingDesignation(target: string, seed: string): string {
  const tag = seed.slice(0, 4).toUpperCase();
  return `${target.toUpperCase()} // ${tag}`;
}

function filterLocomotion(planet: PlanetContext, scienceMode: string) {
  const atmo = catalogItems("atmospheres").find((a) => a.id === planet.atmosphere);
  const density = String(atmo?.density ?? "moderate");
  return catalogItems("locomotion").filter((item) => {
    const req = String(item.requiresAtmosphere ?? "any");
    if (density === "near_vacuum" && req !== "any") return false;
    if (density === "thin" && req === "dense") return false;
    if (scienceMode === "conservative" && item.id === "locomotion_flight_powered" && density !== "dense") {
      return false;
    }
    return true;
  });
}

function filterMetabolism(planet: PlanetContext) {
  const atmo = catalogItems("atmospheres").find((a) => a.id === planet.atmosphere);
  const oxygen = Boolean(atmo?.oxygenAvailable);
  return catalogItems("metabolisms").filter((item) => {
    if (oxygen) return true;
    return !item.requiresOxygen;
  });
}

function streamPath(base: string, rerolls: Record<string, string> | undefined, domain: string): string {
  const count = rerolls?.[domain];
  return count && count !== "0" ? `${base}:r${count}` : base;
}

export function generatePlanetContext(recipe: GenerationRecipeBody): PlanetContext {
  const stream = openStream(recipe.seed, streamPath("planet", recipe.rerolls, "planet"));
  const locks = recipe.locks ?? [];
  const existing = recipe.context?.planet as PlanetContext | undefined;

  const atmosphere = isLocked(locks, "atmosphere") && existing?.atmosphere
    ? existing.atmosphere
    : weightedChoice(
        stream.state,
        catalogItems("atmospheres").map((i) => ({ id: i.id, weight: i.weight })),
      );

  const starClass = isLocked(locks, "starClass") && existing?.starClass
    ? existing.starClass
    : weightedChoice(
        stream.state,
        catalogItems("stellar-regimes").map((i) => ({ id: i.id, weight: i.weight })),
      );

  const gravity = isLocked(locks, "gravity") && existing?.gravity
    ? existing.gravity
    : weightedChoice(
        stream.state,
        catalogItems("gravity-regimes").map((i) => ({ id: i.id, weight: i.weight })),
      );

  const solvent = weightedChoice(
    stream.state,
    catalogItems("solvents").map((i) => ({ id: i.id, weight: i.weight })),
  );

  const temperatureRegime =
    recipe.constraints?.temperature ??
    weightedChoice(stream.state, [
      { id: "temp_temperate", weight: 300 },
      { id: "temp_cold", weight: 200 },
      { id: "temp_hot", weight: 150 },
      { id: "temp_variable", weight: 180 },
    ]);

  const radiationRegime = weightedChoice(stream.state, [
    { id: "radiation_low", weight: 250 },
    { id: "radiation_moderate", weight: 220 },
    { id: "radiation_high", weight: 120 },
  ]);

  const geology = weightedChoice(stream.state, [
    { id: "geology_volcanic", weight: 150 },
    { id: "geology_sedimentary", weight: 200 },
    { id: "geology_cryogenic", weight: 120 },
    { id: "geology_archipelago", weight: 130 },
  ]);

  const biosphereMaturity = weightedChoice(stream.state, [
    { id: "biosphere_young", weight: 150 },
    { id: "biosphere_mature", weight: 300 },
    { id: "biosphere_declining", weight: 80 },
  ]);

  const specialRoll = stream.nextUint32() % 100;
  const specialEnvironment =
    specialRoll < 8 ? "environment_terminator_lock" : specialRoll < 14 ? "environment_subsurface_ocean" : undefined;

  return {
    worldKey: entityKey(recipe.seed, "world"),
    atmosphere,
    starClass,
    gravity,
    solvent,
    temperatureRegime,
    radiationRegime,
    geology,
    biosphereMaturity,
    specialEnvironment,
  };
}

export function generateBiomeContext(recipe: GenerationRecipeBody, planet: PlanetContext): BiomeContext {
  const stream = openStream(recipe.seed, streamPath("biome:0", recipe.rerolls, "biome"));
  const locks = recipe.locks ?? [];
  const existing = recipe.context?.biome as BiomeContext | undefined;

  const archetype = isLocked(locks, "biomeArchetype") && existing?.archetype
    ? existing.archetype
    : weightedChoice(
        stream.state,
        catalogItems("biome-archetypes").map((i) => ({ id: i.id, weight: i.weight })),
      );

  const microhabitats = pickManyUnique(
    stream.state,
    catalogTraitGroup("microhabitats").map((i) => ({ id: i.id, weight: i.weight })),
    3,
  );

  const hazards =
    planet.radiationRegime === "radiation_high"
      ? ["hazard_radiation", "hazard_desiccation"]
      : planet.temperatureRegime === "temp_cold"
        ? ["hazard_freeze", "hazard_brittle_substrate"]
        : ["hazard_storm_cycle"];

  return {
    biomeKey: entityKey(recipe.seed, "biome"),
    archetype,
    temperatureRegime: planet.temperatureRegime,
    substrate: planet.geology,
    productivity: weightedChoice(stream.state, [
      { id: "productivity_low", weight: 120 },
      { id: "productivity_moderate", weight: 280 },
      { id: "productivity_high", weight: 200 },
    ]),
    hazards,
    microhabitats,
    illumination: catalogItems("stellar-regimes").find((s) => s.id === planet.starClass)?.illumination as string ?? "moderate_visible",
  };
}

function generateFloraOrganism(
  recipe: GenerationRecipeBody,
  planet: PlanetContext,
  biome: BiomeContext,
  index: number,
): OrganismDossier {
  const stream = openStream(recipe.seed, streamPath(`flora:${index}`, recipe.rerolls, "flora"));
  const producer = weightedChoice(
    stream.state,
    catalogItems("producer-strategies").map((i) => ({ id: i.id, weight: i.weight })),
  );
  const pigment = weightedChoice(
    stream.state,
    catalogTraitGroup("pigments").map((i) => ({ id: i.id, weight: i.weight })),
  );

  return {
    designation: workingDesignation("flora", `${recipe.seed}-${index}`),
    producerStrategy: producer,
    morphology: {
      architecture: weightedChoice(stream.state, [
        { id: "morph_filamentous", weight: 180 },
        { id: "morph_columnar", weight: 160 },
        { id: "morph_mat", weight: 200 },
        { id: "morph_buoyant_colony", weight: 100 },
      ]),
      anchoring: biome.archetype.includes("ocean") ? "anchoring_drift" : "anchoring_substrate",
    },
    locomotion: ["locomotion_sessile"],
    metabolism: producer.includes("chemosynthetic") ? "metabolism_chemosynthetic" : "metabolism_phototrophic",
    trophicRole: "trophic_primary_producer",
    sensorySystems: [],
    reproduction: weightedChoice(stream.state, [
      { id: "repro_spores", weight: 220 },
      { id: "repro_fragmentation", weight: 160 },
      { id: "repro_broadcast_gametes", weight: 120 },
    ]),
    coloration: pigment,
    adaptations: [
      biome.productivity === "productivity_high" ? "adaptation_rapid_growth" : "adaptation_stress_tolerance",
      planet.solvent === "solvent_water" ? "adaptation_osmotic_balance" : "adaptation_exotic_solvent_membrane",
    ],
    behavior: "behavior_sessile_resource_tracking",
  };
}

function generateFaunaOrganism(
  recipe: GenerationRecipeBody,
  planet: PlanetContext,
  biome: BiomeContext,
  index: number,
): OrganismDossier {
  const stream = openStream(recipe.seed, streamPath(`fauna:${index}:body-plan`, recipe.rerolls, "body-plan"));
  const bodyStream = openStream(recipe.seed, streamPath(`fauna:${index}:locomotion`, recipe.rerolls, "locomotion"));
  const senseStream = openStream(recipe.seed, streamPath(`fauna:${index}:sensory`, recipe.rerolls, "sensory"));
  const locks = recipe.locks ?? [];

  const existingBody = recipe.context?.biome as { bodyPlan?: string } | undefined;

  const bodyPlan = isLocked(locks, "bodyPlan") && existingBody?.bodyPlan
    ? existingBody.bodyPlan
    : weightedChoice(
        stream.state,
        catalogItems("body-plans").map((i) => ({ id: i.id, weight: i.weight })),
      );

  const locomotionOptions = filterLocomotion(planet, recipe.scienceMode);
  const locomotion = [
    isLocked(locks, "locomotion") && recipe.constraints?.locomotion
      ? recipe.constraints.locomotion
      : weightedChoice(
          bodyStream.state,
          locomotionOptions.map((i) => ({ id: i.id, weight: i.weight })),
        ),
  ];

  const metabolism = weightedChoice(
    stream.state,
    filterMetabolism(planet).map((i) => ({ id: i.id, weight: i.weight })),
  );

  const trophicRole = isLocked(locks, "trophicRole") && recipe.constraints?.trophicRole
    ? recipe.constraints.trophicRole
    : weightedChoice(
        stream.state,
        catalogItems("trophic-roles")
          .filter((t) => t.id !== "trophic_primary_producer")
          .map((i) => ({ id: i.id, weight: i.weight })),
      );

  const sensorySystems = pickManyUnique(
    senseStream.state,
    catalogTraitGroup("sensory").map((i) => ({ id: i.id, weight: i.weight })),
    2,
  );

  const adaptations: string[] = [];
  if (planet.gravity === "gravity_high") adaptations.push("adaptation_reinforced_support");
  if (planet.gravity === "gravity_low") adaptations.push("adaptation_lightweight_frame");
  if (planet.atmosphere.includes("dense") || planet.atmosphere.includes("dense")) {
    adaptations.push("adaptation_broad_lift_surfaces");
  }
  if (biome.illumination.includes("dim")) adaptations.push("adaptation_low_light_sensing");

  return {
    designation: workingDesignation("fauna", `${recipe.seed}-${index}`),
    morphology: {
      bodyPlan,
      symmetry: bodyPlan.includes("radial") ? "symmetry_radial" : "symmetry_bilateral",
      covering: weightedChoice(stream.state, [
        { id: "covering_chitin", weight: 180 },
        { id: "covering_membrane", weight: 160 },
        { id: "covering_mineral_plates", weight: 120 },
      ]),
    },
    locomotion,
    metabolism,
    trophicRole,
    sensorySystems,
    reproduction: weightedChoice(stream.state, [
      { id: "repro_sexual", weight: 250 },
      { id: "repro_egg_cyst", weight: 180 },
      { id: "repro_asexual_budding", weight: 120 },
    ]),
    coloration: weightedChoice(
      stream.state,
      catalogTraitGroup("pigments").map((i) => ({ id: i.id, weight: i.weight })),
    ),
    adaptations,
    behavior: trophicRole.includes("predator") ? "behavior_ambush_stalk" : "behavior_foraging_patrol",
  };
}

function buildEcologicalGraph(flora: OrganismDossier[], fauna: OrganismDossier[]): EcologicalGraph {
  const nodes = [
    ...flora.map((f, i) => ({ id: `flora:${i}`, role: f.trophicRole, trophicLevel: 1 })),
    ...fauna.map((f, i) => ({ id: `fauna:${i}`, role: f.trophicRole, trophicLevel: 2 })),
  ];
  const edges: EcologicalGraph["edges"] = [];
  if (flora[0] && fauna[0]) {
    edges.push({ from: "fauna:0", to: "flora:0", interaction: "interaction_herbivory" });
  }
  if (fauna[1]) {
    edges.push({ from: "fauna:1", to: "fauna:0", interaction: "interaction_predation" });
  }
  if (flora[0]) {
    edges.push({ from: "fauna:0", to: "flora:0", interaction: "interaction_competition" });
  }
  edges.push({ from: "fauna:0", to: "flora:0", interaction: "interaction_decomposition" });
  return { nodes, edges };
}

function buildPlausibility(planet: PlanetContext, fauna?: OrganismDossier): { entries: PlausibilityEntry[]; warnings: string[] } {
  const entries: PlausibilityEntry[] = [];
  const warnings: string[] = [];
  const atmo = catalogItems("atmospheres").find((a) => a.id === planet.atmosphere);

  if (planet.gravity === "gravity_low" && atmo?.density === "dense") {
    entries.push({
      trait: "aerial_viability",
      classification: "PLAUSIBLE",
      reason: "Low gravity and dense atmosphere increase feasibility of aerial or buoyant locomotion.",
    });
  }

  if (atmo?.density === "near_vacuum" && fauna?.locomotion.includes("locomotion_flight_powered")) {
    entries.push({
      trait: "locomotion_flight_powered",
      classification: "CONFLICT",
      reason: "Powered atmospheric flight is incompatible with a near-vacuum regime without internal propulsion.",
    });
    warnings.push("Near-vacuum environment conflicts with powered flight selection.");
  }

  if (!atmo?.oxygenAvailable && fauna?.metabolism === "metabolism_aerobic") {
    entries.push({
      trait: "metabolism_aerobic",
      classification: "CONFLICT",
      reason: "Obligate aerobic metabolism requires available oxygen in the environment.",
    });
    warnings.push("Aerobic metabolism selected without usable atmospheric oxygen.");
  }

  if (planet.solvent === "solvent_hydrocarbon") {
    entries.push({
      trait: "solvent_hydrocarbon",
      classification: "SPECULATIVE",
      reason: "Hydrocarbon-solvent biochemistry remains highly speculative without terrestrial analogue.",
    });
  }

  return { entries, warnings };
}

function buildRationale(planet: PlanetContext, organism: OrganismDossier): RationaleEntry[] {
  const rationale: RationaleEntry[] = [];
  for (const adaptation of organism.adaptations) {
    rationale.push({
      trait: adaptation,
      influences: [planet.gravity, planet.atmosphere, planet.temperatureRegime],
      rule: "environment_adaptation_bias",
      confidence: "PLAUSIBLE",
    });
  }
  if (organism.locomotion[0]) {
    rationale.push({
      trait: organism.locomotion[0]!,
      influences: [planet.gravity, planet.atmosphere],
      rule: "locomotion_environment_filter",
      confidence: "PLAUSIBLE",
    });
  }
  return rationale;
}

function assembleResult(
  recipe: GenerationRecipeBody,
  entityType: XenobiologyEntityType | "biosphere",
  payload: Partial<GenerationResultV1>,
  workingDesignationOverride?: string,
): GenerationResultV1 {
  const recipeHash = hashGenerationRecipe(recipe);
  return {
    schema: "xenobiology.generation-result.v1",
    generatorVersion: GENERATOR_VERSION,
    recipe,
    recipeHash,
    entityType,
    context: payload.context ?? {},
    identityCandidate: payload.identityCandidate,
    dossier: payload.dossier ?? {},
    ecology: payload.ecology,
    plausibility: payload.plausibility ?? { entries: [], warnings: [] },
    rationale: payload.rationale ?? [],
    visualization: payload.visualization ?? {},
    provenance: {
      scienceMode: recipe.scienceMode,
      target: recipe.target,
      seed: recipe.seed,
      workingDesignation: workingDesignationOverride ?? workingDesignation(recipe.target, recipe.seed),
    },
    biosphere: payload.biosphere,
  };
}

export function synthesizeGeneration(input: GenerationRecipeBody): GenerationResultV1 {
  const recipe = { ...input, generatorVersion: GENERATOR_VERSION };

  if (recipe.target === "biosphere") {
    const planet = generatePlanetContext(recipe);
    const biomes = [0, 1].map((i) => generateBiomeContext({ ...recipe, seed: `${recipe.seed}-b${i}` }, planet));
    const flora = biomes.flatMap((biome, bi) =>
      [0].map((fi) => generateFloraOrganism({ ...recipe, seed: `${recipe.seed}-f${bi}` }, planet, biome, fi)),
    );
    const fauna = biomes.flatMap((biome, bi) =>
      [0, 1].map((fi) => generateFaunaOrganism({ ...recipe, seed: `${recipe.seed}-a${bi}` }, planet, biome, fi)),
    );
    const ecosystem = buildEcologicalGraph(flora, fauna);
    const plausibility = buildPlausibility(planet, fauna[0]);
    return assembleResult(recipe, "biosphere", {
      context: { planet, biome: biomes[0] },
      dossier: { summary: "Starter biosphere package", biomeCount: biomes.length },
      ecology: ecosystem,
      plausibility,
      rationale: fauna[0] ? buildRationale(planet, fauna[0]) : [],
      visualization: buildVisualizationPacket(planet, biomes[0], fauna[0]),
      biosphere: { planet, biomes, flora, fauna, ecosystem, clade: { lineage: ["clade_root", "clade_branch_a"], derivedTraits: ["trait_derived_sensory"] } },
    });
  }

  const planet = generatePlanetContext(recipe);
  const biome = generateBiomeContext(recipe, planet);

  if (recipe.target === "planet") {
    const identityCandidate = toIdentityCandidate("planet", planet);
    return assembleResult(recipe, "planet", {
      context: { planet },
      identityCandidate,
      dossier: { ...planet, label: "Planetary Context Dossier" },
      plausibility: buildPlausibility(planet),
      visualization: buildVisualizationPacket(planet, biome),
    });
  }

  if (recipe.target === "biome") {
    const identityCandidate = toIdentityCandidate("biome", biome, planet);
    return assembleResult(recipe, "biome", {
      context: { planet, biome },
      identityCandidate,
      dossier: { ...biome, planetaryContext: planet.worldKey },
      plausibility: buildPlausibility(planet),
      visualization: buildVisualizationPacket(planet, biome),
    });
  }

  if (recipe.target === "flora") {
    const organism = generateFloraOrganism(recipe, planet, biome, 0);
    const identityCandidate = toIdentityCandidate("flora", organism, planet, biome);
    return assembleResult(recipe, "flora", {
      context: { planet, biome },
      identityCandidate,
      dossier: organism,
      plausibility: buildPlausibility(planet),
      rationale: buildRationale(planet, organism),
      visualization: buildVisualizationPacket(planet, biome, organism),
    }, organism.designation);
  }

  if (recipe.target === "fauna") {
    const organism = generateFaunaOrganism(recipe, planet, biome, 0);
    const identityCandidate = toIdentityCandidate("fauna", organism, planet, biome);
    const plausibility = buildPlausibility(planet, organism);
    return assembleResult(recipe, "fauna", {
      context: { planet, biome },
      identityCandidate,
      dossier: organism,
      plausibility,
      rationale: buildRationale(planet, organism),
      visualization: buildVisualizationPacket(planet, biome, organism),
    }, organism.designation);
  }

  if (recipe.target === "ecosystem") {
    const flora = [generateFloraOrganism(recipe, planet, biome, 0), generateFloraOrganism(recipe, planet, biome, 1)];
    const fauna = [generateFaunaOrganism(recipe, planet, biome, 0), generateFaunaOrganism(recipe, planet, biome, 1)];
    const ecology = buildEcologicalGraph(flora, fauna);
    const identityCandidate = toIdentityCandidate("ecosystem", ecology, planet, biome);
    return assembleResult(recipe, "ecosystem", {
      context: { planet, biome },
      identityCandidate,
      dossier: { producers: flora.map((f) => f.designation), consumers: fauna.map((f) => f.designation) },
      ecology,
      plausibility: buildPlausibility(planet, fauna[0]),
      visualization: buildVisualizationPacket(planet, biome, fauna[0]),
    });
  }

  if (recipe.target === "clade") {
    const ancestor = generateFaunaOrganism(recipe, planet, biome, 0);
    const descendant = generateFaunaOrganism(
      { ...recipe, seed: `${recipe.seed}-mut-${recipe.mutationIndex ?? 1}`, mutationIndex: recipe.mutationIndex ?? 1 },
      planet,
      biome,
      1,
    );
    const identityCandidate = toIdentityCandidate("clade", { lineage: [ancestor.designation, descendant.designation], traits: descendant.adaptations }, planet);
    return assembleResult(recipe, "clade", {
      context: { planet, biome },
      identityCandidate,
      dossier: { ancestor: ancestor.designation, descendant: descendant.designation, inherited: ancestor.adaptations, derived: descendant.adaptations },
      plausibility: buildPlausibility(planet, descendant),
      rationale: buildRationale(planet, descendant),
      visualization: buildVisualizationPacket(planet, biome, descendant),
    });
  }

  throw new Error(`Unsupported generation target: ${recipe.target}`);
}

export function rerollGenerationDomain(recipe: GenerationRecipeBody, domain: string): GenerationResultV1 {
  const prior = Number(recipe.rerolls?.[domain] ?? "0");
  const rerolls = { ...(recipe.rerolls ?? {}), [domain]: String(prior + 1) };
  return synthesizeGeneration({ ...recipe, rerolls });
}
