/** Moderation-only name comparison key. NOT used for fingerprinting. */
export function normalizeNameForComparison(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function normalizeOptionalNameForComparison(value: string | undefined | null): string | null {
  if (!value) return null;
  const normalized = normalizeNameForComparison(value);
  return normalized.length ? normalized : null;
}
