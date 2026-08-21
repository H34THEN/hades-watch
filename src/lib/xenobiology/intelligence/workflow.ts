import "server-only";

import { assemblePrompt } from "@/lib/ai/prompt/assemble-prompt-core";
import { runChatStream } from "@/lib/ai/chat/run-chat";
import { executeTool } from "@/lib/ai/tools/execute";
import { encodeStreamEvent } from "@/lib/ai/stream/events";
import { getAIProvider, isMockProviderActive } from "@/lib/ai/providers/factory";
import {
  buildGenerationArtifact,
  type XenobiologyWorkflowContext,
} from "@/lib/xenobiology/intelligence/artifact";
import {
  interpretGenerationIntentFromModelOutput,
} from "@/lib/xenobiology/intelligence/intent-to-recipe";
import { parseGenerationIntent, type GenerationIntentV1 } from "@/lib/xenobiology/intelligence/generation-intent";
import type { GenerationResultV1 } from "@/lib/xenobiology/generation/types";
import type { RoleName } from "@/generated/prisma/client";
import type { AIChatMessage } from "@/lib/ai/types";

const XENO_AGENT = "underwatch.xenobiologist.v2";
const XENO_VERSION = "2";

export type XenobiologyWorkflowAction = "interpret" | "generate" | "explain" | "enrich";

export async function runXenobiologyInterpret(input: {
  userRoles: RoleName[];
  userId: string;
  messages: AIChatMessage[];
  modelId?: string;
  concept?: string;
  signal?: AbortSignal;
}): Promise<{ intent: GenerationIntentV1; raw: string }> {
  const lastUser = [...input.messages].reverse().find((m) => m.role === "user");
  const concept = input.concept ?? lastUser?.content ?? "";

  const assembled = assemblePrompt({
    userRoles: input.userRoles,
    agentId: XENO_AGENT,
    agentVersion: XENO_VERSION,
    modelId: input.modelId,
    messages: input.messages.length ? input.messages : [{ role: "user", content: concept }],
    templateInvocation: {
      templateId: "xenobiology.synthesis-from-concept.v1",
      templateVersion: "1",
      variables: {
        concept,
        target: "fauna",
        scienceMode: "speculative",
        requiredTraits: "",
        exclusions: "",
        environment: "",
      },
    },
  });

  const provider = getAIProvider();
  const response = await provider.chat({
    model: assembled.model,
    messages: assembled.messages,
    system: `${assembled.system}\n\nRespond with ONLY a JSON object for xenobiology.generation-intent.v1.`,
    temperature: assembled.temperature,
    maxTokens: assembled.agent.maxOutputTokens,
    thinking: false,
    signal: input.signal,
  });

  const intent = interpretGenerationIntentFromModelOutput(response.content);
  return { intent, raw: response.content };
}

export async function runXenobiologyGenerate(input: {
  userId: string;
  userRoles: RoleName[];
  intent: GenerationIntentV1;
  existingResult?: GenerationResultV1;
  modelId?: string;
}) {
  const parsedIntent = parseGenerationIntent(input.intent);
  const output = await executeTool<{ intent: GenerationIntentV1; existingRecipe?: GenerationResultV1["recipe"] }, { result: GenerationResultV1 }>(
    "xenobiology.generate.v1",
    {
      intent: parsedIntent,
      existingRecipe: input.existingResult?.recipe,
    },
    {
      userId: input.userId,
      userRoles: input.userRoles,
      agentId: XENO_AGENT,
      agentVersion: XENO_VERSION,
      modelId: input.modelId,
    },
  );

  return buildGenerationArtifact(output.result);
}

export async function runXenobiologyExplainStream(input: {
  userRoles: RoleName[];
  userId: string;
  messages: AIChatMessage[];
  currentResult: GenerationResultV1;
  modelId?: string;
  signal?: AbortSignal;
}): Promise<ReadableStream<Uint8Array>> {
  const rationaleBlock = input.currentResult.rationale
    .slice(0, 12)
    .map((r) => `- ${r.trait}: ${r.rule} (${r.confidence})`)
    .join("\n");

  const systemContext = `Authoritative deterministic rationale (do not contradict):\n${rationaleBlock}\n\nPlausibility:\n${input.currentResult.plausibility.entries
    .slice(0, 8)
    .map((e) => `- ${e.trait}: ${e.classification} — ${e.reason}`)
    .join("\n")}`;

  return runChatStream({
    userRoles: input.userRoles,
    body: {
      agentId: XENO_AGENT,
      agentVersion: XENO_VERSION,
      modelId: input.modelId,
      messages: [
        ...input.messages,
        {
          role: "user",
          content: `${systemContext}\n\nExplain using the authoritative rationale above.`,
        },
      ],
      options: { stream: true },
    },
    signal: input.signal,
  });
}

export function runXenobiologyWorkflowStream(input: {
  action: XenobiologyWorkflowAction;
  userRoles: RoleName[];
  userId: string;
  messages: AIChatMessage[];
  workflow: XenobiologyWorkflowContext;
  modelId?: string;
  signal?: AbortSignal;
}): ReadableStream<Uint8Array> {
  return new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(
          encodeStreamEvent({ type: "tool_status", status: "INTERPRETING FIELD REQUEST", toolId: input.action }),
        );

        if (input.action === "interpret") {
          controller.enqueue(
            encodeStreamEvent({ type: "tool_status", status: "VALIDATING SYNTHESIS PARAMETERS" }),
          );
          const { intent } = await runXenobiologyInterpret({
            userRoles: input.userRoles,
            userId: input.userId,
            messages: input.messages,
            modelId: input.modelId,
            signal: input.signal,
          });
          controller.enqueue(encodeStreamEvent({ type: "intent", intent: intent as unknown as Record<string, unknown> }));
          controller.enqueue(encodeStreamEvent({ type: "complete" }));
          controller.close();
          return;
        }

        if (input.action === "generate") {
          const intent = input.workflow.pendingIntent;
          if (!intent) throw new Error("No validated generation intent to execute.");
          controller.enqueue(
            encodeStreamEvent({ type: "tool_status", status: "RUNNING XENOBIOLOGY SYNTHESIS ENGINE", toolId: "xenobiology.generate.v1" }),
          );
          const artifact = await runXenobiologyGenerate({
            userId: input.userId,
            userRoles: input.userRoles,
            intent,
            existingResult: input.workflow.currentResult,
            modelId: input.modelId,
          });
          controller.enqueue(
            encodeStreamEvent({ type: "artifact", artifact: artifact as unknown as Record<string, unknown> }),
          );
          controller.enqueue(
            encodeStreamEvent({ type: "tool_status", status: "ANALYZING GENERATED SPECIMEN" }),
          );

          if (!isMockProviderActive()) {
            const enrich = await runChatStream({
              userRoles: input.userRoles,
              body: {
                agentId: XENO_AGENT,
                agentVersion: XENO_VERSION,
                modelId: input.modelId,
                messages: [
                  {
                    role: "user",
                    content: `Summarize this generated specimen for the operator. Working designation: ${artifact.workingDesignation}. Major traits: ${artifact.majorTraits.join("; ")}. Do not alter identity traits.`,
                  },
                ],
                options: { stream: true },
              },
              signal: input.signal,
            });
            const reader = enrich.getReader();
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (value) controller.enqueue(value);
            }
          } else {
            controller.enqueue(
              encodeStreamEvent({
                type: "token",
                content: `\n[Field signal complete — ${artifact.workingDesignation}]\n`,
              }),
            );
          }

          controller.enqueue(encodeStreamEvent({ type: "complete" }));
          controller.close();
          return;
        }

        if (input.action === "explain" && input.workflow.currentResult) {
          const inner = await runXenobiologyExplainStream({
            userRoles: input.userRoles,
            userId: input.userId,
            messages: input.messages,
            currentResult: input.workflow.currentResult,
            modelId: input.modelId,
            signal: input.signal,
          });
          const reader = inner.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) controller.enqueue(value);
          }
          controller.close();
          return;
        }

        throw new Error("Unsupported workflow action.");
      } catch (error) {
        controller.enqueue(
          encodeStreamEvent({
            type: "error",
            code: "XENO_WORKFLOW_FAILED",
            message: error instanceof Error ? error.message : "Workflow failed.",
          }),
        );
        controller.close();
      }
    },
  });
}
