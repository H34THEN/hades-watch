import { NdjsonLineBuffer } from "@/lib/ai/stream/ndjson-line-buffer";
import type { AIGenerationMetrics } from "@/lib/ai/stream/events";

export type OllamaChatChunk = {
  message?: {
    role?: string;
    content?: string;
    thinking?: string;
  };
  done?: boolean;
  done_reason?: string;
  prompt_eval_count?: number;
  eval_count?: number;
};

export type ParsedOllamaStreamEvent =
  | { kind: "token"; content: string }
  | { kind: "thinking"; status: "active" }
  | { kind: "done"; metrics: AIGenerationMetrics };

export function parseOllamaChatLine(line: string): ParsedOllamaStreamEvent[] {
  const events: ParsedOllamaStreamEvent[] = [];
  let parsed: OllamaChatChunk;
  try {
    parsed = JSON.parse(line) as OllamaChatChunk;
  } catch {
    throw new Error("Malformed provider stream line.");
  }

  if (parsed.message?.thinking) {
    events.push({ kind: "thinking", status: "active" });
  }

  if (parsed.message?.content) {
    events.push({ kind: "token", content: parsed.message.content });
  }

  if (parsed.done) {
    events.push({
      kind: "done",
      metrics: {
        inputTokens: parsed.prompt_eval_count,
        outputTokens: parsed.eval_count,
        completionReason: parsed.done_reason,
      },
    });
  }

  return events;
}

export class OllamaStreamParser {
  private lineBuffer = new NdjsonLineBuffer();
  private sawFirstToken = false;

  feedBytes(chunk: string): ParsedOllamaStreamEvent[] {
    const lines = this.lineBuffer.feed(chunk);
    const out: ParsedOllamaStreamEvent[] = [];
    for (const line of lines) {
      out.push(...parseOllamaChatLine(line));
    }
    return out;
  }

  flush(): ParsedOllamaStreamEvent[] {
    const remaining = this.lineBuffer.flushRemaining();
    if (!remaining) return [];
    try {
      return parseOllamaChatLine(remaining);
    } catch {
      return [];
    }
  }

  markFirstToken(): boolean {
    if (this.sawFirstToken) return false;
    this.sawFirstToken = true;
    return true;
  }
}
