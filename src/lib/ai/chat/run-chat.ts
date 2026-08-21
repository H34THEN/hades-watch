import "server-only";

import { assemblePrompt } from "@/lib/ai/prompt/assemble-prompt-core";
import { getAIProvider, isMockProviderActive } from "@/lib/ai/providers/factory";
import type { AIChatRequestBody } from "@/lib/ai/chat/validate-request";
import type { RoleName } from "@/generated/prisma/client";

export async function runChatGeneration(input: {
  userRoles: RoleName[];
  body: AIChatRequestBody;
  signal?: AbortSignal;
}) {
  const assembled = assemblePrompt({
    userRoles: input.userRoles,
    agentId: input.body.agentId,
    agentVersion: input.body.agentVersion,
    modelId: input.body.modelId,
    messages: input.body.messages,
    templateInvocation: input.body.templateInvocation,
    options: input.body.options,
  });

  const provider = getAIProvider();
  const health = await provider.health();

  if (health.status === "unavailable" && !isMockProviderActive()) {
    throw new Error("Intelligence provider is currently unavailable.");
  }

  const thinking =
    input.body.options?.thinking ??
    (assembled.model.capabilities.thinking ? assembled.thinkingDefault : false);

  const response = await provider.chat({
    model: assembled.model,
    messages: assembled.messages,
    system: assembled.system,
    temperature: assembled.temperature,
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
    },
  };
}

export async function runChatStream(input: {
  userRoles: RoleName[];
  body: AIChatRequestBody;
  signal?: AbortSignal;
}): Promise<ReadableStream<Uint8Array>> {
  const assembled = assemblePrompt({
    userRoles: input.userRoles,
    agentId: input.body.agentId,
    agentVersion: input.body.agentVersion,
    modelId: input.body.modelId,
    messages: input.body.messages,
    templateInvocation: input.body.templateInvocation,
    options: input.body.options,
  });

  const provider = getAIProvider();
  const health = await provider.health();
  if (health.status === "unavailable" && !isMockProviderActive()) {
    throw new Error("Intelligence provider is currently unavailable.");
  }

  const thinking =
    input.body.options?.thinking ??
    (assembled.model.capabilities.thinking ? assembled.thinkingDefault : false);

  const request = {
    model: assembled.model,
    messages: assembled.messages,
    system: assembled.system,
    temperature: assembled.temperature,
    thinking,
    signal: input.signal,
  };

  const meta = {
    type: "meta",
    meta: {
      agentId: assembled.agent.id,
      modelId: assembled.model.id,
      providerId: provider.id,
      mock: isMockProviderActive(),
    },
  };

  const encoder = new TextEncoder();
  const prefix = encoder.encode(JSON.stringify(meta) + "\n");

  if (provider.streamChat) {
    const inner = await provider.streamChat(request);
    return new ReadableStream({
      start(controller) {
        controller.enqueue(prefix);
        const reader = inner.getReader();
        const pump = (): void => {
          reader
            .read()
            .then(({ done, value }) => {
              if (done) {
                controller.close();
                return;
              }
              if (value) controller.enqueue(value);
              pump();
            })
            .catch((error) => controller.error(error));
        };
        pump();
      },
      cancel() {
        inner.cancel().catch(() => undefined);
      },
    });
  }

  const result = await provider.chat(request);
  return new ReadableStream({
    start(controller) {
      controller.enqueue(prefix);
      controller.enqueue(
        encoder.encode(JSON.stringify({ type: "token", content: result.content }) + "\n"),
      );
      controller.enqueue(encoder.encode(JSON.stringify({ type: "done" }) + "\n"));
      controller.close();
    },
  });
}
