import "server-only";

import { MODEL_CATALOG } from "@/lib/ai/models/catalog";
import { encodeStreamEvent } from "@/lib/ai/stream/events";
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
    const started = Date.now();

    if (request.system.includes("xenobiology.generation-intent.v1")) {
      return {
        content: JSON.stringify({
          schema: "xenobiology.generation-intent.v1",
          target: "fauna",
          scienceMode: "speculative",
          constraints: {
    biomeArchetype: "biome_subsurface_ocean",
            trophicRole: "trophic_predator",
            sensoryPreferences: ["sense_vibration"],
            sensoryExclusions: ["sense_visible_vision"],
            activityCycle: "nocturnal",
            sizeRegime: "large",
          },
        }),
        modelId: request.model.id,
        providerId: "mock",
        mock: true,
        thinkingUsed: false,
        metrics: { totalDurationMs: Date.now() - started, timeToFirstTokenMs: 8 },
      };
    }

    return {
      content: `[MOCK EID0LON RESPONSE]\n\nAgent channel received your message. This is deterministic mock output for local development.\n\n---\n${lastUser?.content ?? "(empty)"}\n\n---\nModel: ${request.model.label}\nThinking: ${request.thinking ? "on" : "off"}`,
      modelId: request.model.id,
      providerId: "mock",
      mock: true,
      thinkingUsed: request.thinking ?? false,
      metrics: { totalDurationMs: Date.now() - started, timeToFirstTokenMs: 12 },
    };
  }

  async streamChat(request: AIChatRequestInternal): Promise<ReadableStream<Uint8Array>> {
    const full = await this.chat(request);
    const chunks: string[] = [];
    for (let i = 0; i < full.content.length; i += 48) {
      chunks.push(full.content.slice(i, i + 48));
    }

    return new ReadableStream({
      async start(controller) {
        controller.enqueue(encodeStreamEvent({ type: "started" }));
        await new Promise((r) => setTimeout(r, 8));
        for (const chunk of chunks) {
          if (request.signal?.aborted) {
            controller.enqueue(encodeStreamEvent({ type: "canceled" }));
            controller.close();
            return;
          }
          controller.enqueue(encodeStreamEvent({ type: "token", content: chunk }));
          await new Promise((r) => setTimeout(r, 4));
        }
        controller.enqueue(
          encodeStreamEvent({
            type: "complete",
            metrics: { totalDurationMs: 120, timeToFirstTokenMs: 20, outputTokens: chunks.length },
          }),
        );
        controller.close();
      },
    });
  }
}
