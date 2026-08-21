import "server-only";

import { AIRequestError, normalizeProviderError } from "@/lib/ai/errors";
import { OLLAMA_CHAT_TIMEOUT_MS, OLLAMA_HEALTH_TIMEOUT_MS } from "@/lib/ai/constants";
import { MODEL_CATALOG } from "@/lib/ai/models/catalog";
import { OllamaStreamParser } from "@/lib/ai/providers/ollama-stream-parser";
import { encodeStreamEvent, type AIGenerationMetrics } from "@/lib/ai/stream/events";
import type {
  AIChatRequestInternal,
  AIChatResponse,
  AIProvider,
  AIProviderHealth,
} from "@/lib/ai/types";

function baseUrl(): string {
  return process.env.OLLAMA_BASE_URL?.trim() || "http://127.0.0.1:11434";
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(), timeoutMs);

  const signals = [timeoutController.signal];
  if (init.signal) signals.push(init.signal);

  const composite = new AbortController();
  for (const signal of signals) {
    if (signal.aborted) composite.abort();
    signal.addEventListener("abort", () => composite.abort(), { once: true });
  }

  try {
    return await fetch(url, { ...init, signal: composite.signal });
  } finally {
    clearTimeout(timer);
  }
}

function buildChatBody(request: AIChatRequestInternal, stream: boolean): Record<string, unknown> {
  const body: Record<string, unknown> = {
    model: request.model.providerModelId,
    messages: [{ role: "system", content: request.system }, ...request.messages],
    stream,
    options: {
      temperature: request.temperature ?? request.model.defaults.temperature ?? 0.7,
      num_predict: request.maxTokens ?? request.model.defaults.maxOutputTokens ?? 512,
    },
  };

  if (request.thinking && request.model.capabilities.thinking) {
    body.think = true;
  }

  return body;
}

export class OllamaProvider implements AIProvider {
  id = "ollama" as const;

  async listModels() {
    return MODEL_CATALOG;
  }

  async health(): Promise<AIProviderHealth> {
    try {
      const res = await fetchWithTimeout(`${baseUrl()}/api/tags`, { method: "GET" }, OLLAMA_HEALTH_TIMEOUT_MS);
      if (!res.ok) return { status: "degraded", detail: "Local core responded with an error." };
      return { status: "healthy", detail: "Local core reachable." };
    } catch {
      return { status: "unavailable", detail: "Local core offline." };
    }
  }

  async chat(request: AIChatRequestInternal): Promise<AIChatResponse> {
    const started = Date.now();
    const res = await fetchWithTimeout(
      `${baseUrl()}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildChatBody(request, false)),
        signal: request.signal,
      },
      OLLAMA_CHAT_TIMEOUT_MS,
    );

    if (!res.ok) {
      throw new AIRequestError("AI_PROVIDER_STREAM_ERROR", "Local core rejected the generation request.", 502);
    }

    const data = (await res.json()) as {
      message?: { content?: string };
      prompt_eval_count?: number;
      eval_count?: number;
    };

    return {
      content: data.message?.content?.trim() || "(empty response)",
      modelId: request.model.id,
      providerId: "ollama",
      thinkingUsed: Boolean(request.thinking && request.model.capabilities.thinking),
      metrics: {
        inputTokens: data.prompt_eval_count,
        outputTokens: data.eval_count,
        totalDurationMs: Date.now() - started,
      },
    };
  }

  async streamChat(request: AIChatRequestInternal): Promise<ReadableStream<Uint8Array>> {
    const started = Date.now();
    let firstTokenAt: number | null = null;

    const res = await fetchWithTimeout(
      `${baseUrl()}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildChatBody(request, true)),
        signal: request.signal,
      },
      OLLAMA_CHAT_TIMEOUT_MS,
    );

    if (!res.ok || !res.body) {
      throw new AIRequestError("AI_PROVIDER_STREAM_ERROR", "Local core rejected the streaming request.", 502);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    const parser = new OllamaStreamParser();

    return new ReadableStream({
      async start(controller) {
        controller.enqueue(encodeStreamEvent({ type: "started" }));

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunkText = decoder.decode(value, { stream: true });
            const parsedEvents = parser.feedBytes(chunkText);

            for (const event of parsedEvents) {
              if (event.kind === "thinking") {
                controller.enqueue(encodeStreamEvent({ type: "thinking", status: "active" }));
              }
              if (event.kind === "token") {
                if (parser.markFirstToken()) {
                  firstTokenAt = Date.now();
                }
                controller.enqueue(encodeStreamEvent({ type: "token", content: event.content }));
              }
              if (event.kind === "done") {
                const metrics: AIGenerationMetrics = {
                  ...event.metrics,
                  timeToFirstTokenMs: firstTokenAt ? firstTokenAt - started : undefined,
                  totalDurationMs: Date.now() - started,
                };
                controller.enqueue(encodeStreamEvent({ type: "metrics", metrics }));
                controller.enqueue(encodeStreamEvent({ type: "complete", metrics }));
              }
            }
          }

          for (const event of parser.flush()) {
            if (event.kind === "token") {
              controller.enqueue(encodeStreamEvent({ type: "token", content: event.content }));
            }
          }

          controller.enqueue(
            encodeStreamEvent({
              type: "complete",
              metrics: { totalDurationMs: Date.now() - started, timeToFirstTokenMs: firstTokenAt ? firstTokenAt - started : undefined },
            }),
          );
          controller.close();
        } catch (error) {
          const normalized = normalizeProviderError(error, request.signal);
          controller.enqueue(
            encodeStreamEvent({ type: "error", code: normalized.code, message: normalized.message }),
          );
          controller.close();
        }
      },
      cancel() {
        reader.cancel().catch(() => undefined);
      },
    });
  }
}
