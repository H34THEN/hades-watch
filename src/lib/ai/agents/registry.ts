import type { AgentDefinition } from "@/lib/ai/agents/types";

export const AGENTS: AgentDefinition[] = [
  {
    id: "underwatch.general.v1",
    version: "1",
    slug: "general",
    name: "Underwatch General",
    shortDescription: "Ask, brainstorm, draft, and analyze within Hades Watch boundaries.",
    preferredModelClass: "default",
    systemSkillIds: ["hadeswatch.base-policy.v1", "hadeswatch.house-style.v1"],
    capabilities: ["chat", "brainstorm"],
    outputMode: "markdown",
    maxOutputTokens: 512,
    enabled: true,
  },
  {
    id: "underwatch.mission-architect.v1",
    version: "1",
    slug: "mission-architect",
    name: "Mission Architect",
    shortDescription: "Turn operation seeds into structured mission drafts (no database writes).",
    preferredModelClass: "structured",
    systemSkillIds: ["hadeswatch.base-policy.v1", "hadeswatch.house-style.v1", "hadeswatch.structured-output.v1"],
    defaultTemplateIds: ["hadeswatch.mission-concept.v1"],
    capabilities: ["mission-draft"],
    outputMode: "markdown",
    temperature: 0.5,
    maxOutputTokens: 800,
    enabled: true,
  },
  {
    id: "underwatch.xenobiologist.v1",
    version: "1",
    slug: "xenobiologist",
    name: "Xenobiologist",
    shortDescription: "Enrich deterministic Xenobiology records without altering specimen identity.",
    preferredModelClass: "structured",
    systemSkillIds: [
      "hadeswatch.base-policy.v1",
      "hadeswatch.house-style.v1",
      "hadeswatch.structured-output.v1",
      "xenobiology.identity-preservation.v1",
    ],
    defaultTemplateIds: ["xenobiology.field-narrative.v1", "xenobiology.visualization-refinement.v1"],
    capabilities: ["xenobiology-enrichment"],
    outputMode: "markdown",
    temperature: 0.6,
    maxOutputTokens: 900,
    enabled: true,
  },
  {
    id: "underwatch.xenobiologist.v2",
    version: "2",
    slug: "xenobiologist",
    name: "Xenobiologist",
    shortDescription:
      "Translate concepts into deterministic Synthesis Engine constraints, then enrich generated specimens.",
    preferredModelClass: "structured",
    systemSkillIds: [
      "hadeswatch.base-policy.v1",
      "hadeswatch.house-style.v1",
      "hadeswatch.structured-output.v1",
      "xenobiology.identity-preservation.v1",
    ],
    defaultTemplateIds: [
      "xenobiology.synthesis-from-concept.v1",
      "xenobiology.field-narrative.v1",
      "xenobiology.visualization-refinement.v1",
    ],
    allowedToolIds: [
      "xenobiology.generate.v1",
      "xenobiology.validate-generation.v1",
      "xenobiology.get-own-record.v1",
      "xenobiology.get-public-entry.v1",
      "xenobiology.get-generator-options.v1",
    ],
    capabilities: ["xenobiology-synthesis", "xenobiology-enrichment"],
    outputMode: "structured",
    outputSchemaId: "xenobiology.generation-intent.v1",
    temperature: 0.55,
    maxOutputTokens: 900,
    enabled: true,
  },
  {
    id: "underwatch.asset-forge.v1",
    version: "1",
    slug: "asset-forge",
    name: "Asset Forge",
    shortDescription: "Build image-generation prompt packets for Hades Watch visual assets.",
    preferredModelClass: "creative",
    fallbackModelClass: "default",
    systemSkillIds: ["hadeswatch.base-policy.v1", "hadeswatch.asset-prompt.v1"],
    defaultTemplateIds: ["hadeswatch.avatar-asset-prompt.v1"],
    capabilities: ["visual-prompts"],
    outputMode: "markdown",
    maxOutputTokens: 800,
    enabled: true,
  },
  {
    id: "underwatch.lore-archivist.v1",
    version: "1",
    slug: "lore-archivist",
    name: "Lore Archivist",
    shortDescription: "Draft archive-safe lore and continuity notes (no auto-publication).",
    preferredModelClass: "default",
    // Lore drafting favors the fast default instruct model; creative profile available via manual model pick.
    systemSkillIds: ["hadeswatch.base-policy.v1", "hadeswatch.house-style.v1"],
    capabilities: ["lore-draft"],
    outputMode: "markdown",
    maxOutputTokens: 1000,
    enabled: true,
  },
  {
    id: "underwatch.transmission-writer.v1",
    version: "1",
    slug: "transmission-writer",
    name: "Transmission Writer",
    shortDescription: "Draft announcements and in-universe transmissions (no auto-publish).",
    preferredModelClass: "structured",
    systemSkillIds: ["hadeswatch.base-policy.v1", "hadeswatch.house-style.v1"],
    defaultTemplateIds: ["hadeswatch.transmission-draft.v1"],
    capabilities: ["transmission-draft"],
    outputMode: "markdown",
    temperature: 0.55,
    maxOutputTokens: 600,
    enabled: true,
  },
];

export function getAgentById(id: string): AgentDefinition | undefined {
  return AGENTS.find((a) => a.id === id && a.enabled);
}

export function canUserAccessAgent(userRoles: string[], agent: AgentDefinition): boolean {
  if (!agent.enabled) return false;
  if (!agent.allowedRoles?.length) return true;
  return agent.allowedRoles.some((role) => userRoles.includes(role));
}
