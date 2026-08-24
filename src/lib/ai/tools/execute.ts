import "server-only";

import { writeAuditLog } from "@/lib/audit";
import { assertAgentToolAccess, getToolById } from "@/lib/ai/tools/registry";
import { ToolExecutionError, type ToolAuthorizationContext } from "@/lib/ai/tools/types";

export const MAX_TOOL_CYCLES = 6;

export async function executeTool<TInput, TOutput>(
  toolId: string,
  input: TInput,
  ctx: ToolAuthorizationContext,
): Promise<TOutput> {
  assertAgentToolAccess(ctx.agentId, toolId);
  const tool = getToolById(toolId);
  if (!tool) {
    throw new ToolExecutionError("AI_TOOL_UNKNOWN", "Unknown tool.", 404);
  }

  const parsedInput = tool.inputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new ToolExecutionError(
      "AI_TOOL_INVALID_INPUT",
      parsedInput.error.issues[0]?.message ?? "Invalid tool input.",
      400,
    );
  }

  const started = Date.now();
  let success = true;
  let errorCode: string | undefined;

  try {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new ToolExecutionError("AI_TOOL_TIMEOUT", "Tool timed out.", 504)), tool.timeoutMs),
    );
    const raw = await Promise.race([tool.execute(parsedInput.data, ctx), timeout]);
    const parsedOutput = tool.outputSchema.safeParse(raw);
    if (!parsedOutput.success) {
      throw new ToolExecutionError("AI_TOOL_INVALID_OUTPUT", "Tool returned invalid output.", 502);
    }

    await writeAuditLog({
      action: "ai.tool.executed",
      actorId: ctx.userId,
      metadata: {
        toolId: tool.id,
        toolVersion: tool.version,
        agentId: ctx.agentId,
        agentVersion: ctx.agentVersion,
        modelId: ctx.modelId,
        durationMs: Date.now() - started,
        success: true,
        mutating: tool.mutating,
      },
    }).catch(() => undefined);

    return parsedOutput.data as TOutput;
  } catch (error) {
    success = false;
    errorCode = error instanceof ToolExecutionError ? error.code : "AI_TOOL_FAILED";
    await writeAuditLog({
      action: "ai.tool.failed",
      actorId: ctx.userId,
      metadata: {
        toolId: tool.id,
        agentId: ctx.agentId,
        durationMs: Date.now() - started,
        success,
        code: errorCode,
      },
    }).catch(() => undefined);
    throw error;
  }
}
