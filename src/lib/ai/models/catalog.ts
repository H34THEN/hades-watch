import type { AIModelClass, AIModelDescriptor } from "@/lib/ai/types";

/** Logical model catalog — agents reference modelClass, not provider model IDs. */
export const MODEL_CATALOG: AIModelDescriptor[] = [
  {
    id: "qwen3-4b",
    providerId: "ollama",
    providerModelId: "qwen3:4b",
    label: "Qwen3 4B",
    description: "Default local model for structured generation and general Underwatch intelligence.",
    tier: "default",
    modelClass: "default",
    capabilities: {
      chat: true,
      structuredOutput: true,
      thinking: true,
      tools: false,
      vision: false,
    },
    defaults: {
      contextWindow: 8192,
      temperature: 0.7,
      thinking: false,
    },
    access: {
      approvedUser: true,
    },
  },
  {
    id: "qwen3-4b-structured",
    providerId: "ollama",
    providerModelId: "qwen3:4b",
    label: "Qwen3 4B (Structured)",
    description: "Same model routed for structured drafting tasks.",
    tier: "default",
    modelClass: "structured",
    capabilities: {
      chat: true,
      structuredOutput: true,
      thinking: true,
      tools: false,
      vision: false,
    },
    defaults: {
      contextWindow: 8192,
      temperature: 0.4,
      thinking: false,
    },
    access: {
      approvedUser: true,
    },
  },
  {
    id: "neural-daredevil-8b",
    providerId: "ollama",
    providerModelId: "closex/neuraldaredevil-8b-abliterated:latest",
    label: "Neural Daredevil 8B",
    description:
      "Creative / experimental local model for unconstrained ideation and roleplay-style drafting. Not default.",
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
    },
    access: {
      approvedUser: true,
      roles: ["Owner", "Admin"],
    },
  },
];

const CLASS_PRIORITY: AIModelClass[] = ["default", "fast", "structured", "reasoning", "creative"];

export function resolveModelByClass(modelClass: AIModelClass): AIModelDescriptor {
  const match = MODEL_CATALOG.find((m) => m.modelClass === modelClass);
  if (match) return match;
  return MODEL_CATALOG.find((m) => m.modelClass === "default")!;
}

export function resolveModelById(modelId: string | undefined, fallbackClass: AIModelClass): AIModelDescriptor {
  if (modelId) {
    const explicit = MODEL_CATALOG.find((m) => m.id === modelId);
    if (explicit) return explicit;
  }
  return resolveModelByClass(fallbackClass);
}

export function listModelClasses(): AIModelClass[] {
  return CLASS_PRIORITY;
}
