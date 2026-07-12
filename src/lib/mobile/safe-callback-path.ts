/**
 * Validates post-login callback paths for deep-link return flows.
 * Rejects protocol-relative, external, and malformed URLs.
 */
export function getSafeCallbackPath(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;

  try {
    const url = new URL(trimmed, "https://hadeswatch.com");
    if (!url.pathname.startsWith("/")) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
