import "server-only";

import JSZip from "jszip";
import sanitizeHtml from "sanitize-html";
import { K0R34D3R_MAX_EPUB_BYTES } from "@/lib/arcane-tools/k0r34d3r/types";
import { trimExtractedTextForMvp } from "@/lib/arcane-tools/k0r34d3r/text-utils";
import { ALLOWED_EPUB_EXTENSIONS, ALLOWED_EPUB_MIMES } from "@/lib/arcane-tools/k0r34d3r/constants";

export type EpubExtractResult =
  | { ok: true; text: string; chapterCount: number }
  | { ok: false; error: string };

export function validateEpubUpload(file: { name: string; type: string; size: number }):
  | { ok: true }
  | { ok: false; error: string } {
  if (!file || file.size === 0) {
    return { ok: false, error: "EPUB file is required." };
  }
  if (file.size > K0R34D3R_MAX_EPUB_BYTES) {
    return { ok: false, error: "EPUB exceeds 20 MB limit." };
  }
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  if (!ALLOWED_EPUB_EXTENSIONS.has(ext)) {
    return { ok: false, error: "Unsupported file type. Use .epub." };
  }
  if (file.type && !ALLOWED_EPUB_MIMES.has(file.type)) {
    return { ok: false, error: `Unsupported EPUB MIME type (${file.type}).` };
  }
  return { ok: true };
}

function htmlToPlainText(html: string): string {
  const stripped = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  });
  return stripped
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseOpfSpine(opfXml: string): string[] {
  const itemRefs = [...opfXml.matchAll(/<itemref[^>]+idref="([^"]+)"/gi)].map((m) => m[1]!);
  const items = new Map<string, string>();
  for (const match of opfXml.matchAll(/<item[^>]+id="([^"]+)"[^>]+href="([^"]+)"/gi)) {
    items.set(match[1]!, match[2]!);
  }
  return itemRefs.map((id) => items.get(id)).filter((href): href is string => Boolean(href));
}

function resolveZipPath(baseDir: string, href: string): string {
  const parts = `${baseDir}/${href}`.split("/").filter(Boolean);
  const resolved: string[] = [];
  for (const part of parts) {
    if (part === ".") continue;
    if (part === "..") {
      resolved.pop();
      continue;
    }
    resolved.push(part);
  }
  return resolved.join("/");
}

export async function extractTextFromEpubBuffer(buffer: Buffer): Promise<EpubExtractResult> {
  try {
    const zip = await JSZip.loadAsync(buffer);
    const containerFile = zip.file("META-INF/container.xml");
    if (!containerFile) {
      return { ok: false, error: "The Reader could not extract readable text from this EPUB." };
    }

    const containerXml = await containerFile.async("string");
    const rootfileMatch = containerXml.match(/full-path="([^"]+)"/i);
    const opfPath = rootfileMatch?.[1];
    if (!opfPath) {
      return { ok: false, error: "The Reader could not extract readable text from this EPUB." };
    }

    const opfFile = zip.file(opfPath);
    if (!opfFile) {
      return { ok: false, error: "The Reader could not extract readable text from this EPUB." };
    }

    const opfXml = await opfFile.async("string");
    const spineHrefs = parseOpfSpine(opfXml);
    const opfDir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/")) : "";

    const chapterTexts: string[] = [];
    for (const href of spineHrefs) {
      const path = resolveZipPath(opfDir, href);
      const chapterFile = zip.file(path);
      if (!chapterFile) continue;
      const raw = await chapterFile.async("string");
      const plain = htmlToPlainText(raw);
      if (plain) chapterTexts.push(plain);
    }

    const text = trimExtractedTextForMvp(chapterTexts.join("\n\n"));
    if (!text) {
      return { ok: false, error: "The Reader could not extract readable text from this EPUB." };
    }

    return { ok: true, text, chapterCount: chapterTexts.length };
  } catch {
    return { ok: false, error: "The Reader could not extract readable text from this EPUB." };
  }
}
