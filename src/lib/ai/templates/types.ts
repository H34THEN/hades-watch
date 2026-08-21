export type PromptTemplateVariableType =
  | "text"
  | "textarea"
  | "select"
  | "multiselect"
  | "boolean"
  | "number";

export type PromptTemplateVariable = {
  key: string;
  label: string;
  description?: string;
  type: PromptTemplateVariableType;
  required: boolean;
  defaultValue?: unknown;
  options?: { value: string; label: string }[];
};

export type PromptTemplateSource = {
  kind: "existing_hades_watch" | "new_underwatch_ai";
  path?: string;
};

export type PromptTemplateDefinition = {
  id: string;
  version: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  compatibleAgentIds?: string[];
  variables: PromptTemplateVariable[];
  prompt: string;
  outputSchemaId?: string;
  access?: {
    approvedUser?: boolean;
    roles?: string[];
  };
  enabled: boolean;
  source?: PromptTemplateSource;
};
