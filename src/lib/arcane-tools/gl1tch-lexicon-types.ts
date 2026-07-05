import { CYBERPUNK_LEXICON_CATEGORIES } from "../../../prisma/seed/gl1tch-lexicon/cyberpunk-seed-data";
import {
  GLITCH_LEXICON_CATEGORIES as CORE_GLITCH_LEXICON_CATEGORIES,
  GLITCH_LEXICON_SEED_TERMS,
  slugifyTerm,
  type GlitchLexiconRiskLevel,
  type GlitchLexiconSeedTerm,
} from "../../../prisma/seed/gl1tch-lexicon/seed-data";

export const GLITCH_LEXICON_CATEGORIES = [
  ...CORE_GLITCH_LEXICON_CATEGORIES,
  ...CYBERPUNK_LEXICON_CATEGORIES,
] as const;

export {
  GLITCH_LEXICON_SEED_TERMS,
  slugifyTerm,
  type GlitchLexiconRiskLevel,
  type GlitchLexiconSeedTerm,
};

export const GLITCH_LEXICON_MOTTO = "Track the signal. Do not weaponize the static.";

export const GLITCH_LEXICON_SAFETY =
  "This glossary documents language drift for media literacy and cultural context. It is not a guide to bypass moderation or harm others.";

export type GlitchLexiconRiskFilter = "all" | "low" | "contextual" | "sensitive" | "restricted";

export const RISK_LEVEL_LABELS: Record<string, string> = {
  low: "Low",
  contextual: "Contextual",
  sensitive: "Sensitive",
  restricted: "Restricted",
  blocked: "Blocked",
};

export function categoryLabel(slug: string): string {
  return GLITCH_LEXICON_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

export function categoryDescription(slug: string): string | undefined {
  return GLITCH_LEXICON_CATEGORIES.find((c) => c.slug === slug)?.description;
}

export function parseJsonArray(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((x): x is string => typeof x === "string");
  return [];
}
