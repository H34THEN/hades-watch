import type { RoleName } from "@/generated/prisma/client";
import { getAgentById } from "@/lib/ai/agents/registry";
import type { AgentDefinition } from "@/lib/ai/agents/types";
import { MAX_CHAT_MESSAGES, MAX_MESSAGE_CHARS } from "@/lib/ai/constants";
import { resolveModelById } from "@/lib/ai/models/catalog";
import { assertModelAccess } from "@/lib/ai/models/access";
import { getSkillsByIds } from "@/lib/ai/skills/registry";
import { getTemplateById } from "@/lib/ai/templates/registry";
import { interpolateTemplate } from "@/lib/ai/templates/interpolate";
import type { AIChatMessage, AIModelDescriptor } from "@/lib/ai/types";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";

export type AssembledPrompt = {
  agent: AgentDefinition;
  model: AIModelDescriptor;
  system: string;
  messages: AIChatMessage[];
  thinkingDefault: boolean;
  temperature?: number;
  templateId?: string;
  templateVersion?: string;
};

export type AssemblePromptInput = {
  userRoles: RoleName[];
  agentId: string;
  agentVersion: string;
  modelId?: string;
  messages: AIChatMessage[];
  templateInvocation?: {
    templateId: string;
    templateVersion: string;
    variables: Record<string, unknown>;
  };
  options?: {
    thinking?: boolean;
  };
};

function validateMessages(messages: AIChatMessage[]): void {
  if (!messages.length) throw new Error("At least one user message is required.");
  if (messages.length > MAX_CHAT_MESSAGES) throw new Error("Too many messages in conversation.");
  for (const message of messages) {
    if (message.role !== "user" && message.role !== "assistant") {
      throw new Error("Invalid message role.");
    }
    if (message.content.length > MAX_MESSAGE_CHARS) {
      throw new Error("Message exceeds size limit.");
    }
  }
  assertNoSecretStructuredKeys({ messages });
}

export function assemblePrompt(input: AssemblePromptInput): AssembledPrompt {
  const agent = getAgentById(input.agentId);
  if (!agent || agent.version !== input.agentVersion) {
    throw new Error("Unknown or incompatible agent.");
  }

  validateMessages(input.messages);

  const model = resolveModelById(input.modelId, agent.preferredModelClass);
  assertModelAccess(input.userRoles, model);

  const skills = getSkillsByIds(agent.systemSkillIds);
  const skillBlock = skills.map((s) => `## ${s.name}\n${s.instructions}`).join("\n\n");

  let templateBlock = "";
  if (input.templateInvocation) {
    const template = getTemplateById(input.templateInvocation.templateId);
    if (!template || template.version !== input.templateInvocation.templateVersion) {
      throw new Error("Unknown or incompatible template.");
    }
    assertNoSecretStructuredKeys(input.templateInvocation.variables);
    const { prompt, missing } = interpolateTemplate(template, input.templateInvocation.variables);
    if (missing.length) {
      throw new Error(`Missing required template variables: ${missing.join(", ")}`);
    }
    templateBlock = `\n\n## Active Template: ${template.name}\n${prompt}`;
  }

  const system = `# Agent: ${agent.name}\n${agent.shortDescription}\n\n${skillBlock}${templateBlock}`;

  return {
    agent,
    model,
    system,
    messages: input.messages,
    thinkingDefault: model.defaults.thinking ?? false,
    temperature: agent.temperature ?? model.defaults.temperature,
    templateId: input.templateInvocation?.templateId,
    templateVersion: input.templateInvocation?.templateVersion,
  };
}
