import type { AIModelClass, AIModelDescriptor } from "@/lib/ai/types";

/** Logical class → canonical model ID routing. */
export const MODEL_CLASS_ROUTING: Record<AIModelClass, string> = {
  default: "qwen3-4b-instruct-2507",
  fast: "qwen3-4b-instruct-2507",
  structured: "qwen3-4b-instruct-2507",
  creative: "neural-daredevil-8b",
  reasoning: "qwen3-4b-reasoning",
};

export const MODEL_CATALOG: AIModelDescriptor[] = [
  {
    id: "qwen3-4b-instruct-2507",
    providerId: "ollama",
    providerModelId: "qwen3:4b-instruct-2507-q4_K_M",
    label: "Qwen3 4B Instruct",
    description: "Default fast local model for instruction following, structured drafting, and general EID0LON work.",
    tier: "default",
    modelClass: "default",
    capabilities: {
      chat: true,
      structuredOutput: true,
      thinking: false,
      tools: true,
      vision: false,
    },
    defaults: {
      contextWindow: 8192,
      temperature: 0.7,
      thinking: false,
      maxOutputTokens: 512,
    },
    access: {
      approvedUser: true,
    },
  },
  {
    id: "qwen3-4b-reasoning",
    providerId: "ollama",
    providerModelId: "qwen3:4b",
    label: "Qwen3 4B Reasoning",
    description:
      "Reasoning-capable Qwen profile for deep analysis. Higher latency on CPU — enable Deep Reasoning only when needed.",
    tier: "experimental",
    modelClass: "reasoning",
    capabilities: {
      chat: true,
      structuredOutput: true,
      thinking: true,
      tools: true,
      vision: false,
    },
    defaults: {
      contextWindow: 8192,
      temperature: 0.6,
      thinking: false,
      maxOutputTokens: 768,
    },
    access: {
      approvedUser: true,
      roles: ["Owner", "Admin"],
    },
  },
  {
    id: "neural-daredevil-8b",
    providerId: "ollama",
    providerModelId: "closex/neuraldaredevil-8b-abliterated:latest",
    label: "Neural Daredevil 8B",
    description:
      "Creative / experimental local model for prose, roleplay-style drafting, and visual prompt ideation. Not factual or authoritative.",
    tier: "creative",
    modelClass: "creative",
    capabilities: {
      chat: true,
      structuredOutput: false,
      thinking: false,
      tools: false,
      vision: false,
    },
    defaults: {
      contextWindow: 8192,
      temperature: 0.9,
      thinking: false,
      maxOutputTokens: 900,
    },
    access: {
      approvedUser: true,
      roles: ["Owner", "Admin"],
    },
  },
];

export function getModelById(id: string): AIModelDescriptor | undefined {
  return MODEL_CATALOG.find((m) => m.id === id);
}

export function resolveModelByClass(modelClass: AIModelClass): AIModelDescriptor {
  const id = MODEL_CLASS_ROUTING[modelClass] ?? MODEL_CLASS_ROUTING.default;
  return getModelById(id) ?? MODEL_CATALOG[0]!;
}

export function resolveModelById(modelId: string | undefined, fallbackClass: AIModelClass): AIModelDescriptor {
  if (modelId) {
    const explicit = getModelById(modelId);
    if (explicit) return explicit;
  }
  return resolveModelByClass(fallbackClass);
}

export function listModelClasses(): AIModelClass[] {
  return ["default", "fast", "structured", "reasoning", "creative"];
}

export function getDefaultModelId(): string {
  return MODEL_CLASS_ROUTING.default;
}
