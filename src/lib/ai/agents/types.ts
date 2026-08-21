import type { AIModelClass } from "@/lib/ai/types";

export type AgentDefinition = {
  id: string;
  version: string;
  slug: string;
  name: string;
  shortDescription: string;
  longDescription?: string;
  systemSkillIds: string[];
  defaultTemplateIds?: string[];
  preferredModelClass: AIModelClass;
  fallbackModelClass?: AIModelClass;
  capabilities: string[];
  allowedRoles?: string[];
  outputMode: "text" | "markdown" | "structured";
  outputSchemaId?: string;
  allowedToolIds?: string[];
  temperature?: number;
  maxOutputTokens?: number;
  enabled: boolean;
};
