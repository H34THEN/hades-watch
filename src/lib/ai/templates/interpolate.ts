import type { PromptTemplateDefinition, PromptTemplateVariable } from "@/lib/ai/templates/types";

const VARIABLE_PATTERN = /\{\{([a-zA-Z0-9_]+)\}\}/g;

export function extractTemplateVariableKeys(prompt: string): string[] {
  const keys = new Set<string>();
  for (const match of prompt.matchAll(VARIABLE_PATTERN)) {
    if (match[1]) keys.add(match[1]);
  }
  return [...keys];
}

function formatVariableValue(variable: PromptTemplateVariable, value: unknown): string {
  if (value === undefined || value === null) return "";
  if (variable.type === "boolean") return value ? "yes" : "no";
  if (variable.type === "multiselect" && Array.isArray(value)) return value.join(", ");
  return String(value).trim();
}

export function interpolateTemplate(
  template: PromptTemplateDefinition,
  variables: Record<string, unknown>,
): { prompt: string; missing: string[]; unknown: string[] } {
  const declared = new Set(template.variables.map((v) => v.key));
  const referenced = extractTemplateVariableKeys(template.prompt);

  const missing = template.variables.filter((v) => v.required && !formatVariableValue(v, variables[v.key])).map((v) => v.key);
  const unknown = Object.keys(variables).filter((k) => !declared.has(k));

  let prompt = template.prompt;
  for (const variable of template.variables) {
    const raw = variables[variable.key] ?? variable.defaultValue;
    const formatted = formatVariableValue(variable, raw);
    prompt = prompt.replaceAll(`{{${variable.key}}}`, formatted);
  }

  for (const key of referenced) {
    if (!declared.has(key)) {
      throw new Error(`Template ${template.id} references unknown variable: ${key}`);
    }
    if (prompt.includes(`{{${key}}}`)) {
      throw new Error(`Template variable not supplied: ${key}`);
    }
  }

  return { prompt, missing, unknown };
}
