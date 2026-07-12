import "server-only";

const MAX_URL_LENGTH = 2048;
const FETCH_TIMEOUT_MS = 10_000;
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 3;

const BLOCKED_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "metadata.google.internal",
  "metadata",
]);

function isPrivateIpv4(host: string): boolean {
  const parts = host.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p))) return false;
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}

function isPrivateIpv6(host: string): boolean {
  const normalized = host.toLowerCase();
  return (
    normalized === "::1" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80")
  );
}

export function validatePublicArticleUrl(raw: string):
  | { ok: true; url: URL }
  | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "URL is required." };
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    return { ok: false, error: "URL is too long." };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, error: "Enter a valid http or https URL." };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, error: "Only http and https URLs are allowed." };
  }

  const hostname = url.hostname.toLowerCase();
  if (BLOCKED_HOSTS.has(hostname)) {
    return { ok: false, error: "This URL is not allowed." };
  }
  if (hostname.endsWith(".local") || hostname.endsWith(".internal")) {
    return { ok: false, error: "This URL is not allowed." };
  }
  if (isPrivateIpv4(hostname) || isPrivateIpv6(hostname)) {
    return { ok: false, error: "Private or internal URLs are not allowed." };
  }

  return { ok: true, url };
}

async function assertResolvedHostIsPublic(hostname: string): Promise<void> {
  const dns = await import("dns").then((m) => m.promises);
  const results = await dns.lookup(hostname, { all: true });
  for (const entry of results) {
    const address = entry.address.toLowerCase();
    if (
      BLOCKED_HOSTS.has(address) ||
      isPrivateIpv4(address) ||
      isPrivateIpv6(address) ||
      address === "169.254.169.254"
    ) {
      throw new Error("blocked");
    }
  }
}

async function fetchWithRedirects(url: URL, redirectsLeft = MAX_REDIRECTS): Promise<Response> {
  if (redirectsLeft < 0) {
    throw new Error("Too many redirects.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      redirect: "manual",
      signal: controller.signal,
      headers: {
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1",
        "User-Agent": "HadesWatch-K0R34D3R/1.0 (+https://hadeswatch.com)",
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error("Redirect without location.");
      const next = new URL(location, url);
      const validated = validatePublicArticleUrl(next.toString());
      if (!validated.ok) throw new Error(validated.error);
      await assertResolvedHostIsPublic(validated.url.hostname);
      return fetchWithRedirects(validated.url, redirectsLeft - 1);
    }

    return response;
  } finally {
    clearTimeout(timeout);
  }
}

function extractTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match?.[1]) return null;
  return match[1].replace(/\s+/g, " ").trim().slice(0, 200) || null;
}

function extractReadableHtml(html: string): string {
  const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  if (articleMatch?.[1]) return articleMatch[1];
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch?.[1]) return mainMatch[1];
  const roleMatch = html.match(/<div[^>]+role="main"[^>]*>([\s\S]*?)<\/div>/i);
  if (roleMatch?.[1]) return roleMatch[1];
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch?.[1] ?? html;
}

function htmlToPlainText(html: string): string {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  const text = withoutScripts
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[^\S\n]+/g, " ")
    .trim();
  return text;
}

export type ArticleExtractResult =
  | { ok: true; title: string | null; text: string; sourceUrl: string }
  | { ok: false; error: string };

export async function extractArticleFromUrl(rawUrl: string): Promise<ArticleExtractResult> {
  const validated = validatePublicArticleUrl(rawUrl);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  try {
    await assertResolvedHostIsPublic(validated.url.hostname);
    const response = await fetchWithRedirects(validated.url);
    if (!response.ok) {
      return {
        ok: false,
        error: "K0R34D3R could not safely extract this article. You can still paste the text manually.",
      };
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (
      !contentType.includes("text/html") &&
      !contentType.includes("application/xhtml") &&
      !contentType.includes("text/plain")
    ) {
      return {
        ok: false,
        error: "K0R34D3R could not safely extract this article. You can still paste the text manually.",
      };
    }

    const reader = response.body?.getReader();
    if (!reader) {
      return {
        ok: false,
        error: "K0R34D3R could not safely extract this article. You can still paste the text manually.",
      };
    }

    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_RESPONSE_BYTES) {
        return {
          ok: false,
          error: "K0R34D3R could not safely extract this article. You can still paste the text manually.",
        };
      }
      chunks.push(value);
    }

    const html = Buffer.concat(chunks).toString("utf8");
    const title = extractTitle(html);
    const readable = extractReadableHtml(html);
    const text = htmlToPlainText(readable);

    if (!text || text.length < 80) {
      return {
        ok: false,
        error: "K0R34D3R could not safely extract this article. You can still paste the text manually.",
      };
    }

    const { trimArticleText } = await import("@/lib/arcane-tools/k0r34d3r/text-utils");
    return {
      ok: true,
      title,
      text: trimArticleText(text),
      sourceUrl: validated.url.toString(),
    };
  } catch {
    return {
      ok: false,
      error: "K0R34D3R could not safely extract this article. You can still paste the text manually.",
    };
  }
}
