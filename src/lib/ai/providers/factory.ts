import "server-only";

import type { AIProvider, AIProviderId } from "@/lib/ai/types";
import { MockProvider } from "@/lib/ai/providers/mock";
import { OllamaProvider } from "@/lib/ai/providers/ollama";

export function getConfiguredProviderId(): AIProviderId {
  const configured = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (configured === "mock") return "mock";
  if (configured === "ollama") return "ollama";
  if (process.env.NODE_ENV === "test") return "mock";
  if (process.env.NODE_ENV === "development" && process.env.AI_USE_MOCK === "true") return "mock";
  return "ollama";
}

export function getAIProvider(): AIProvider {
  const id = getConfiguredProviderId();
  if (id === "mock") return new MockProvider();
  return new OllamaProvider();
}

export function isMockProviderActive(): boolean {
  return getConfiguredProviderId() === "mock";
}
