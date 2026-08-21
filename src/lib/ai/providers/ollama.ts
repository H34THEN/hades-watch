import "server-only";

import { MODEL_CATALOG } from "@/lib/ai/models/catalog";
import { OLLAMA_CHAT_TIMEOUT_MS, OLLAMA_HEALTH_TIMEOUT_MS } from "@/lib/ai/constants";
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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: init.signal ?? controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export class OllamaProvider implements AIProvider {
  id = "ollama" as const;

  async listModels() {
    return MODEL_CATALOG;
  }

  async health(): Promise<AIProviderHealth> {
    try {
      const res = await fetchWithTimeout(`${baseUrl()}/api/tags`, { method: "GET" }, OLLAMA_HEALTH_TIMEOUT_MS);
      if (!res.ok) return { status: "degraded", detail: "Ollama responded with an error." };
      return { status: "healthy", detail: "Ollama reachable." };
    } catch {
      return { status: "unavailable", detail: "Ollama is not reachable from the server." };
    }
  }

  async chat(request: AIChatRequestInternal): Promise<AIChatResponse> {
    const body: Record<string, unknown> = {
      model: request.model.providerModelId,
      messages: [{ role: "system", content: request.system }, ...request.messages],
      stream: false,
      options: {
        temperature: request.temperature ?? request.model.defaults.temperature ?? 0.7,
      },
    };

    if (request.thinking && request.model.capabilities.thinking) {
      body.think = true;
    }

    const res = await fetchWithTimeout(
      `${baseUrl()}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: request.signal,
      },
      OLLAMA_CHAT_TIMEOUT_MS,
    );

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Provider error (${res.status}). ${text.slice(0, 200)}`);
    }

    const data = (await res.json()) as { message?: { content?: string } };
    return {
      content: data.message?.content?.trim() || "(empty response)",
      modelId: request.model.id,
      providerId: "ollama",
      thinkingUsed: Boolean(request.thinking && request.model.capabilities.thinking),
    };
  }

  async streamChat(request: AIChatRequestInternal): Promise<ReadableStream<Uint8Array>> {
    const body: Record<string, unknown> = {
      model: request.model.providerModelId,
      messages: [{ role: "system", content: request.system }, ...request.messages],
      stream: true,
      options: {
        temperature: request.temperature ?? request.model.defaults.temperature ?? 0.7,
      },
    };

    if (request.thinking && request.model.capabilities.thinking) {
      body.think = true;
    }

    const res = await fetchWithTimeout(
      `${baseUrl()}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: request.signal,
      },
      OLLAMA_CHAT_TIMEOUT_MS,
    );

    if (!res.ok || !res.body) {
      throw new Error("Streaming provider error.");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();

    return new ReadableStream({
      async pull(controller) {
        const { done, value } = await reader.read();
        if (done) {
          controller.enqueue(encoder.encode(JSON.stringify({ type: "done" }) + "\n"));
          controller.close();
          return;
        }
        const text = decoder.decode(value, { stream: true });
        for (const line of text.split("\n").filter(Boolean)) {
          try {
            const parsed = JSON.parse(line) as { message?: { content?: string } };
            const token = parsed.message?.content;
            if (token) {
              controller.enqueue(encoder.encode(JSON.stringify({ type: "token", content: token }) + "\n"));
            }
          } catch {
            // ignore malformed partial lines
          }
        }
      },
      cancel() {
        reader.cancel().catch(() => undefined);
      },
    });
  }
}
