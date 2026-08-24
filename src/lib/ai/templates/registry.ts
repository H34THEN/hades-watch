import type { PromptTemplateDefinition } from "@/lib/ai/templates/types";

export const TEMPLATES: PromptTemplateDefinition[] = [
  {
    id: "hadeswatch.mission-concept.v1",
    version: "1",
    slug: "mission-concept",
    name: "Mission Concept Draft",
    description: "Turn an operation seed into a structured Hades Watch mission draft (advisory only).",
    category: "Missions",
    tags: ["mission", "draft"],
    compatibleAgentIds: ["underwatch.mission-architect.v1"],
    variables: [
      { key: "faction", label: "Faction / sponsor", type: "text", required: false },
      { key: "setting", label: "Setting", type: "text", required: true },
      { key: "tone", label: "Tone", type: "select", required: true, options: [
        { value: "civic", label: "Civic / Underwatch" },
        { value: "covert", label: "Covert / field" },
        { value: "ritual", label: "Ritual / myth-tech" },
      ]},
      { key: "difficulty", label: "Difficulty", type: "select", required: true, options: [
        { value: "routine", label: "Routine" },
        { value: "demanding", label: "Demanding" },
        { value: "hazardous", label: "Hazardous" },
      ]},
      { key: "missionType", label: "Mission type", type: "text", required: true },
      { key: "complication", label: "Desired complication", type: "textarea", required: false },
      { key: "moralAmbiguity", label: "Moral ambiguity note", type: "textarea", required: false },
    ],
    prompt: `Draft a Hades Watch mission concept (DRAFT ONLY — not committed).

Setting: {{setting}}
Tone: {{tone}}
Difficulty: {{difficulty}}
Mission type: {{missionType}}
Faction/sponsor: {{faction}}
Complication: {{complication}}
Moral ambiguity: {{moralAmbiguity}}

Return sections:
1. Mission title (working)
2. Briefing hook
3. Objectives (3–5)
4. Proof / submission expectations
5. Safety / consent notes
6. Optional badge/visual concept line`,
    enabled: true,
    source: { kind: "existing_hades_watch", path: "src/lib/missions/first-descent-pack.ts" },
  },
  {
    id: "hadeswatch.avatar-asset-prompt.v1",
    version: "1",
    slug: "avatar-asset-prompt",
    name: "Avatar Asset Prompt",
    description: "Build reusable image-generation prompt packets for Hades Watch avatar assets.",
    category: "Visual Assets",
    tags: ["avatar", "visual"],
    compatibleAgentIds: ["underwatch.asset-forge.v1"],
    variables: [
      { key: "subject", label: "Subject description", type: "textarea", required: true },
      { key: "visualStyle", label: "Visual style", type: "text", required: true, defaultValue: "Hades Watch cyberpunk gothic avatar-builder, technomythic underworld" },
      { key: "clothing", label: "Clothing / gear", type: "textarea", required: false },
      { key: "environment", label: "Environment", type: "text", required: false },
      { key: "mood", label: "Mood", type: "text", required: false },
      { key: "framing", label: "Framing", type: "select", required: true, options: [
        { value: "full_body", label: "Full body" },
        { value: "portrait", label: "Portrait bust" },
        { value: "layer_overlay", label: "Single clothing layer overlay" },
      ]},
    ],
    prompt: `Create an avatar asset prompt packet for Hades Watch.

Subject: {{subject}}
Style: {{visualStyle}}
Clothing/gear: {{clothing}}
Environment: {{environment}}
Mood: {{mood}}
Framing: {{framing}}

Use modular avatar rules: 1024x1024, transparent background when possible, layer-ready edges for overlays.

Return:
- Portrait prompt
- Full-body prompt (if applicable)
- Negative constraints list`,
    enabled: true,
    source: { kind: "existing_hades_watch", path: "docs/AVATAR_PROMPT_REFERENCE.md" },
  },
  {
    id: "hadeswatch.transmission-draft.v1",
    version: "1",
    slug: "transmission-draft",
    name: "Transmission Draft",
    description: "Draft an in-universe Hades Watch transmission or announcement (not for auto-publish).",
    category: "Transmissions",
    tags: ["transmission", "announcement"],
    compatibleAgentIds: ["underwatch.transmission-writer.v1"],
    variables: [
      { key: "audience", label: "Audience", type: "text", required: true },
      { key: "topic", label: "Topic", type: "text", required: true },
      { key: "urgency", label: "Urgency", type: "select", required: true, options: [
        { value: "routine", label: "Routine" },
        { value: "elevated", label: "Elevated" },
        { value: "critical", label: "Critical" },
      ]},
      { key: "keyPoints", label: "Key points", type: "textarea", required: true },
      { key: "tone", label: "Tone", type: "text", required: false, defaultValue: "Underwatch official, restrained" },
    ],
    prompt: `Draft a Hades Watch transmission (DRAFT — requires human review before publish).

Audience: {{audience}}
Topic: {{topic}}
Urgency: {{urgency}}
Tone: {{tone}}
Key points:
{{keyPoints}}

Include: headline, body, optional operator note for moderators.`,
    enabled: true,
    source: { kind: "new_underwatch_ai" },
  },
  {
    id: "xenobiology.field-narrative.v1",
    version: "1",
    slug: "field-narrative",
    name: "Xenobiology Field Narrative",
    description: "Enrich deterministic Xenobiology generation output with expedition field prose.",
    category: "Xenobiology",
    tags: ["xenobiology", "narrative"],
    compatibleAgentIds: ["underwatch.xenobiologist.v1", "underwatch.xenobiologist.v2"],
    variables: [
      { key: "structuredResult", label: "Structured generation result (JSON or summary)", type: "textarea", required: true },
      { key: "expeditionContext", label: "Expedition context", type: "textarea", required: false },
      { key: "observerNotes", label: "Observer emphasis", type: "textarea", required: false },
    ],
    prompt: `Enrich the following authoritative Xenobiology structured result with field narrative prose.
DO NOT change identity-defining traits, body plan, limb count, symmetry, locomotion anatomy, or metabolism class.

Structured result:
{{structuredResult}}

Expedition context: {{expeditionContext}}
Observer emphasis: {{observerNotes}}

Return:
1. Field designation reference (working title only)
2. Expedition log narrative
3. Behavioral observations
4. Environmental readout prose
5. Explicit list: "Preserved identity markers" (unchanged from source)`,
    enabled: true,
    source: { kind: "existing_hades_watch", path: "src/lib/xenobiology/generation/" },
  },
  {
    id: "xenobiology.visualization-refinement.v1",
    version: "1",
    slug: "visualization-refinement",
    name: "Specimen Art Prompt Refinement",
    description: "Refine deterministic visualization packet text without altering specimen identity.",
    category: "Xenobiology",
    tags: ["xenobiology", "visual"],
    compatibleAgentIds: ["underwatch.xenobiologist.v1", "underwatch.asset-forge.v1"],
    variables: [
      { key: "visualizationPacket", label: "Deterministic visualization packet", type: "textarea", required: true },
      { key: "focusView", label: "Focus view", type: "select", required: true, options: [
        { value: "field_sketch", label: "Field sketch" },
        { value: "specimen_plate", label: "Specimen plate" },
        { value: "environmental_plate", label: "Environmental plate" },
        { value: "detail_study", label: "Detail study" },
      ]},
      { key: "renderNotes", label: "Render notes", type: "textarea", required: false },
    ],
    prompt: `Refine the image-generation prompt for the selected view.
The deterministic visualization packet is authoritative for anatomy and environment.

Packet:
{{visualizationPacket}}

Focus view: {{focusView}}
Render notes: {{renderNotes}}

Preserve: limb count, symmetry, locomotion anatomy, environment, major adaptations, generated coloration.
Return: refined prompt + negative constraints.`,
    enabled: true,
    source: { kind: "existing_hades_watch", path: "src/lib/xenobiology/generation/visualization/prompts.ts" },
  },
  {
    id: "xenobiology.synthesis-from-concept.v1",
    version: "1",
    slug: "synthesis-from-concept",
    name: "Synthesis From Concept",
    description: "Translate a natural-language organism concept into validated generator constraints.",
    category: "Xenobiology",
    tags: ["xenobiology", "synthesis", "intent"],
    compatibleAgentIds: ["underwatch.xenobiologist.v2"],
    outputSchemaId: "xenobiology.generation-intent.v1",
    variables: [
      { key: "concept", label: "Organism / environment concept", type: "textarea", required: true },
      { key: "target", label: "Generation target", type: "select", required: false, options: [
        { value: "fauna", label: "Fauna" },
        { value: "flora", label: "Flora" },
        { value: "biome", label: "Biome" },
        { value: "planet", label: "Planet" },
        { value: "ecosystem", label: "Ecosystem" },
        { value: "clade", label: "Clade" },
        { value: "biosphere", label: "Biosphere" },
      ]},
      { key: "scienceMode", label: "Science mode", type: "select", required: false, options: [
        { value: "conservative", label: "Conservative" },
        { value: "speculative", label: "Speculative" },
        { value: "wild", label: "Wild" },
      ]},
      { key: "requiredTraits", label: "Required traits", type: "textarea", required: false },
      { key: "exclusions", label: "Exclusions", type: "textarea", required: false },
      { key: "environment", label: "Environment notes", type: "textarea", required: false },
    ],
    prompt: `Translate the user's Xenobiology concept into a JSON object conforming to schema xenobiology.generation-intent.v1.
Return ONLY valid JSON — no prose, no markdown fences.

Rules:
- Use only known catalog IDs for constraint fields (gravityRegime, atmosphere, biomeArchetype, locomotion, trophicRole, sensoryPreferences, etc.).
- Do NOT include identityPayload, fingerprint, registry IDs, ownerId, or publication fields.
- This is a generator REQUEST, not a specimen identity.

Concept: {{concept}}
Preferred target: {{target}}
Science mode: {{scienceMode}}
Required traits: {{requiredTraits}}
Exclusions: {{exclusions}}
Environment: {{environment}}

JSON shape:
{
  "schema": "xenobiology.generation-intent.v1",
  "target": "...",
  "scienceMode": "...",
  "constraints": { ... }
}`,
    enabled: true,
    source: { kind: "new_underwatch_ai" },
  },
];

export function getTemplateById(id: string): PromptTemplateDefinition | undefined {
  return TEMPLATES.find((t) => t.id === id && t.enabled);
}

export function listTemplateCategories(): string[] {
  return [...new Set(TEMPLATES.filter((t) => t.enabled).map((t) => t.category))];
}
