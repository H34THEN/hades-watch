import type { z } from "zod";

export type ToolAuthorizationContext = {
  userId: string;
  userRoles: string[];
  agentId: string;
  agentVersion: string;
  modelId?: string;
};

export type ToolDefinition<TInput extends z.ZodType, TOutput extends z.ZodType> = {
  id: string;
  version: string;
  description: string;
  mutating: boolean;
  inputSchema: TInput;
  outputSchema: TOutput;
  /** Agent IDs permitted to invoke this tool. */
  allowedAgentIds: string[];
  timeoutMs: number;
  execute: (input: z.infer<TInput>, ctx: ToolAuthorizationContext) => Promise<z.infer<TOutput>>;
};

export class ToolExecutionError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "ToolExecutionError";
    this.code = code;
    this.status = status;
  }
}
