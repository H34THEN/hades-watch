export type AIStreamEvent =
  | { type: "meta"; meta: Record<string, unknown> }
  | { type: "queued"; position: number }
  | { type: "started" }
  | { type: "thinking"; status: "active" | "complete" }
  | { type: "token"; content: string }
  | { type: "metrics"; metrics: AIGenerationMetrics }
  | { type: "complete"; metrics?: AIGenerationMetrics }
  | { type: "error"; code: string; message: string }
  | { type: "canceled" }
  | { type: "intent"; intent: Record<string, unknown> }
  | { type: "artifact"; artifact: Record<string, unknown> }
  | { type: "tool_status"; status: string; toolId?: string };

export type AIGenerationMetrics = {
  timeToFirstTokenMs?: number;
  totalDurationMs?: number;
  queuedDurationMs?: number;
  inputTokens?: number;
  outputTokens?: number;
  completionReason?: string;
};

export function encodeStreamEvent(event: AIStreamEvent): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(event)}\n`);
}
