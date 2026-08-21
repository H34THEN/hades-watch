export type AIProviderId = "ollama" | "openai_compatible" | "openai" | "anthropic" | "mock";

export type AIModelClass = "default" | "fast" | "creative" | "structured" | "reasoning";

export type AIModelTier = "default" | "creative" | "experimental" | "fallback";

export type AIChatRole = "user" | "assistant";

export type AIProviderHealthClass = "healthy" | "degraded" | "unavailable" | "mock";

export type AIChatMessage = {
  role: AIChatRole;
  content: string;
};

export type AIModelCapabilities = {
  chat: boolean;
  structuredOutput: boolean;
  thinking: boolean;
  tools: boolean;
  vision: boolean;
};

export type AIModelDescriptor = {
  id: string;
  providerId: AIProviderId;
  providerModelId: string;
  label: string;
  description: string;
  tier: AIModelTier;
  modelClass: AIModelClass;
  capabilities: AIModelCapabilities;
  defaults: {
    contextWindow?: number;
    temperature?: number;
    thinking?: boolean;
    maxOutputTokens?: number;
  };
  access: {
    approvedUser: boolean;
    roles?: string[];
  };
};

export type AIProviderHealth = {
  status: AIProviderHealthClass;
  detail: string;
};

export type AIChatRequestInternal = {
  model: AIModelDescriptor;
  messages: AIChatMessage[];
  system: string;
  temperature?: number;
  maxTokens?: number;
  thinking?: boolean;
  signal?: AbortSignal;
};

export type AIChatResponse = {
  content: string;
  modelId: string;
  providerId: AIProviderId;
  mock?: boolean;
  thinkingUsed?: boolean;
  metrics?: {
    inputTokens?: number;
    outputTokens?: number;
    totalDurationMs?: number;
    timeToFirstTokenMs?: number;
  };
};

export interface AIProvider {
  id: AIProviderId;
  listModels(): Promise<AIModelDescriptor[]>;
  health(): Promise<AIProviderHealth>;
  chat(request: AIChatRequestInternal): Promise<AIChatResponse>;
  streamChat?(request: AIChatRequestInternal): Promise<ReadableStream<Uint8Array>>;
}

export type IntelligenceCapabilities = {
  intelligence: boolean;
  chat: boolean;
  streaming: boolean;
  agents: boolean;
  templates: boolean;
  skills: boolean;
  tools: boolean;
  knowledge: boolean;
  imageGeneration: boolean;
  conversationPersistence: boolean;
};
