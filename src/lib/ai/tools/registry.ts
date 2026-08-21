import { XENOLOGY_TOOLS } from "@/lib/ai/tools/xenobiology/handlers";
import { assertAgentToolAccess as assertAgentToolAccessCore } from "@/lib/ai/tools/permissions-core";
import type { ToolDefinition } from "@/lib/ai/tools/types";
import type { z } from "zod";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TOOL_REGISTRY: ToolDefinition<any, any>[] = [...XENOLOGY_TOOLS];

export function getToolById(id: string): ToolDefinition<z.ZodType, z.ZodType> | undefined {
  return TOOL_REGISTRY.find((t) => t.id === id);
}

export function listToolsForAgent(agentId: string): ToolDefinition<z.ZodType, z.ZodType>[] {
  return TOOL_REGISTRY.filter((t) => t.allowedAgentIds.includes(agentId));
}

export function assertAgentToolAccess(agentId: string, toolId: string): void {
  assertAgentToolAccessCore(agentId, toolId);
  if (!getToolById(toolId)) {
    throw new Error(`Unknown tool: ${toolId}`);
  }
}
