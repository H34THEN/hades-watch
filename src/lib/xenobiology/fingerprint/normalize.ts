/** NFC-normalize identity-bearing strings. Non-strings pass through unchanged. */
export function normalizeUnicode(value: string): string {
  return value.normalize("NFC");
}

/** Sort object keys by UTF-16 code unit lexical order (language-independent for ASCII identifiers). */
export function sortObjectKeys(keys: string[]): string[] {
  return [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}
