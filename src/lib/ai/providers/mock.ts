import "server-only";

import { MODEL_CATALOG } from "@/lib/ai/models/catalog";
import type {
  AIChatRequestInternal,
  AIChatResponse,
  AIProvider,
  AIProviderHealth,
} from "@/lib/ai/types";

export class MockProvider implements AIProvider {
  id = "mock" as const;

  async listModels() {
    return MODEL_CATALOG;
  }

  async health(): Promise<AIProviderHealth> {
    return { status: "mock", detail: "Mock provider active (development/testing)." };
  }

  async chat(request: AIChatRequestInternal): Promise<AIChatResponse> {
    const lastUser = [...request.messages].reverse().find((m) => m.role === "user");
    return {
      content: `[MOCK EID0LON RESPONSE]\n\nAgent channel received your message. This is deterministic mock output for local development.\n\n---\n${lastUser?.content ?? "(empty)"}\n\n---\nModel: ${request.model.label}\nThinking: ${request.thinking ? "on" : "off"}`,
      modelId: request.model.id,
      providerId: "mock",
      mock: true,
      thinkingUsed: request.thinking ?? false,
    };
  }

  async streamChat(request: AIChatRequestInternal): Promise<ReadableStream<Uint8Array>> {
    const full = await this.chat(request);
    const encoder = new TextEncoder();
    const chunks: string[] = [];
    for (let i = 0; i < full.content.length; i += 48) {
      chunks.push(full.content.slice(i, i + 48));
    }
    return new ReadableStream({
      async start(controller) {
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(JSON.stringify({ type: "token", content: chunk }) + "\n"));
          await new Promise((r) => setTimeout(r, 5));
        }
        controller.enqueue(encoder.encode(JSON.stringify({ type: "done" }) + "\n"));
        controller.close();
      },
    });
  }
}
