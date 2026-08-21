import type { IntelligenceCapabilities } from "@/lib/ai/types";

export const INTELLIGENCE_CAPABILITIES: IntelligenceCapabilities = {
  intelligence: true,
  chat: true,
  streaming: true,
  agents: true,
  templates: true,
  skills: true,
  tools: false, // global app tools remain off; agent-scoped Xenobiology tools enabled per agent
  knowledge: false,
  imageGeneration: false,
  conversationPersistence: false,
};

export const MAX_CHAT_MESSAGES = 40;
export const MAX_MESSAGE_CHARS = 12_000;
export const MAX_CHAT_REQUEST_BYTES = 96_000;
export const OLLAMA_HEALTH_TIMEOUT_MS = Number(process.env.AI_HEALTH_TIMEOUT_MS ?? 4_000);
export const OLLAMA_CHAT_TIMEOUT_MS = Number(process.env.AI_GENERATION_TIMEOUT_MS ?? 600_000);
export const MAX_TOOL_CYCLES = 6;
