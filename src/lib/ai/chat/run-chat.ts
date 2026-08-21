import "server-only";

import { assemblePrompt } from "@/lib/ai/prompt/assemble-prompt-core";
import { trimMessagesForContext } from "@/lib/ai/chat/context-budget";
import { AIRequestError, normalizeProviderError } from "@/lib/ai/errors";
import { generationQueue } from "@/lib/ai/queue/generation-queue";
import { reconcileModelRuntime } from "@/lib/ai/models/discovery";
import { getAIProvider, isMockProviderActive } from "@/lib/ai/providers/factory";
import { encodeStreamEvent } from "@/lib/ai/stream/events";
import type { AIChatRequestBody } from "@/lib/ai/chat/validate-request";
import type { RoleName } from "@/generated/prisma/client";

function resolveMaxTokens(agentMax: number | undefined, modelDefault: number | undefined): number {
  return agentMax ?? modelDefault ?? 512;
}

async function prepareRequest(input: {
  userRoles: RoleName[];
  body: AIChatRequestBody;
}) {
  const assembled = assemblePrompt({
    userRoles: input.userRoles,
    agentId: input.body.agentId,
    agentVersion: input.body.agentVersion,
    modelId: input.body.modelId,
    messages: trimMessagesForContext(input.body.messages),
    templateInvocation: input.body.templateInvocation,
    options: input.body.options,
  });

  const runtime = await reconcileModelRuntime(assembled.model);
  if (!runtime.providerReachable && !isMockProviderActive()) {
    throw new AIRequestError("AI_PROVIDER_UNAVAILABLE", "Local core offline.", 503);
  }
  if (!runtime.installed && !isMockProviderActive()) {
    throw new AIRequestError(
      "AI_MODEL_NOT_INSTALLED",
      `Model ${assembled.model.label} is not installed on the local core.`,
      503,
    );
  }

  const thinking =
    input.body.options?.thinking ??
    (assembled.model.capabilities.thinking ? assembled.thinkingDefault : false);

  if (thinking && !assembled.model.capabilities.thinking) {
    throw new AIRequestError("AI_INVALID_REQUEST", "Deep reasoning is not supported for this model.", 400);
  }

  return {
    assembled,
    thinking,
    maxTokens: resolveMaxTokens(assembled.agent.maxOutputTokens, assembled.model.defaults.maxOutputTokens),
  };
}

export async function runChatGeneration(input: {
  userRoles: RoleName[];
  body: AIChatRequestBody;
  signal?: AbortSignal;
}) {
  const { assembled, thinking, maxTokens } = await prepareRequest(input);
  const provider = getAIProvider();
  const started = Date.now();

  const { release, queuedDurationMs } = await generationQueue.acquire(input.signal);

  try {
    const response = await provider.chat({
      model: assembled.model,
      messages: assembled.messages,
      system: assembled.system,
      temperature: assembled.temperature,
      maxTokens,
      thinking,
      signal: input.signal,
    });

    return {
      response,
      meta: {
        agentId: assembled.agent.id,
        agentVersion: assembled.agent.version,
        modelId: assembled.model.id,
        providerId: provider.id,
        templateId: assembled.templateId,
        templateVersion: assembled.templateVersion,
        mock: response.mock ?? false,
        queuedDurationMs,
        totalDurationMs: Date.now() - started,
        inputTokens: response.metrics?.inputTokens,
        outputTokens: response.metrics?.outputTokens,
      },
    };
  } finally {
    release();
  }
}

export async function runChatStream(input: {
  userRoles: RoleName[];
  body: AIChatRequestBody;
  signal?: AbortSignal;
}): Promise<ReadableStream<Uint8Array>> {
  const { assembled, thinking, maxTokens } = await prepareRequest(input);
  const provider = getAIProvider();

  let queueRelease: (() => void) | null = null;

  const queueWait = generationQueue.acquire(input.signal).then((ticket) => {
    queueRelease = ticket.release;
    return ticket;
  });

  return new ReadableStream({
    async start(controller) {
      controller.enqueue(
        encodeStreamEvent({
          type: "meta",
          meta: {
            agentId: assembled.agent.id,
            agentVersion: assembled.agent.version,
            modelId: assembled.model.id,
            providerId: provider.id,
            mock: isMockProviderActive(),
          },
        }),
      );

      try {
        const ticket = await queueWait;
        if (ticket.queuePosition > 0) {
          controller.enqueue(encodeStreamEvent({ type: "queued", position: ticket.queuePosition }));
        }

        const request = {
          model: assembled.model,
          messages: assembled.messages,
          system: assembled.system,
          temperature: assembled.temperature,
          maxTokens,
          thinking,
          signal: input.signal,
        };

        if (!provider.streamChat) {
          const result = await provider.chat(request);
          controller.enqueue(encodeStreamEvent({ type: "started" }));
          controller.enqueue(encodeStreamEvent({ type: "token", content: result.content }));
          controller.enqueue(
            encodeStreamEvent({
              type: "complete",
              metrics: { totalDurationMs: result.metrics?.totalDurationMs, queuedDurationMs: ticket.queuedDurationMs },
            }),
          );
          controller.close();
          return;
        }

        const inner = await provider.streamChat(request);
        const reader = inner.getReader();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) controller.enqueue(value);
        }

        controller.close();
      } catch (error) {
        const normalized = normalizeProviderError(error, input.signal);
        if (normalized.code === "AI_REQUEST_CANCELED") {
          controller.enqueue(encodeStreamEvent({ type: "canceled" }));
        } else {
          controller.enqueue(
            encodeStreamEvent({ type: "error", code: normalized.code, message: normalized.message }),
          );
        }
        controller.close();
      } finally {
        queueRelease?.();
      }
    },
    cancel() {
      queueRelease?.();
    },
  });
}

export function getQueueSnapshot() {
  return generationQueue.snapshot();
}
