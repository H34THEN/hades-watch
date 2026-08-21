/** Agent-scoped tool permissions (testable without DB). */
export const TOOL_AGENT_ALLOWLIST: Record<string, string[]> = {
  "xenobiology.generate.v1": ["underwatch.xenobiologist.v2"],
  "xenobiology.validate-generation.v1": ["underwatch.xenobiologist.v2"],
  "xenobiology.get-own-record.v1": ["underwatch.xenobiologist.v2"],
  "xenobiology.get-public-entry.v1": ["underwatch.xenobiologist.v2"],
  "xenobiology.get-generator-options.v1": ["underwatch.xenobiologist.v2"],
};

export function isToolAllowedForAgent(agentId: string, toolId: string): boolean {
  return TOOL_AGENT_ALLOWLIST[toolId]?.includes(agentId) ?? false;
}

export function assertAgentToolAccess(agentId: string, toolId: string): void {
  if (!isToolAllowedForAgent(agentId, toolId)) {
    throw new Error(`Agent ${agentId} is not permitted to use ${toolId}.`);
  }
}

export const XENOLOGY_TOOL_IDS = Object.keys(TOOL_AGENT_ALLOWLIST);
