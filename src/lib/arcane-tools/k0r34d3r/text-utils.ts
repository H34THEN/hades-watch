import {
  K0R34D3R_MAX_ARTICLE_CHARS,
  K0R34D3R_MAX_EXTRACTED_CHARS,
  K0R34D3R_TEXT_PREVIEW_CHARS,
} from "@/lib/arcane-tools/k0r34d3r/types";

export function normalizeReaderText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function countWords(text: string): number {
  const normalized = normalizeReaderText(text);
  if (!normalized) return 0;
  return normalized.split(/\s+/).filter(Boolean).length;
}

export function countCharacters(text: string): number {
  return normalizeReaderText(text).length;
}

export function sanitizeK0R34D3RTitle(title: string): string {
  const trimmed = title.replace(/\s+/g, " ").trim();
  if (!trimmed) return "Untitled signal";
  return trimmed.slice(0, 120);
}

export function trimExtractedTextForMvp(text: string, maxChars = K0R34D3R_MAX_EXTRACTED_CHARS): string {
  const normalized = normalizeReaderText(text);
  if (normalized.length <= maxChars) return normalized;
  return `${normalized.slice(0, maxChars).trimEnd()}…`;
}

export function trimArticleText(text: string): string {
  return trimExtractedTextForMvp(text, K0R34D3R_MAX_ARTICLE_CHARS);
}

export function buildTextPreview(text: string): string {
  const normalized = normalizeReaderText(text);
  if (normalized.length <= K0R34D3R_TEXT_PREVIEW_CHARS) return normalized;
  return `${normalized.slice(0, K0R34D3R_TEXT_PREVIEW_CHARS).trimEnd()}…`;
}
