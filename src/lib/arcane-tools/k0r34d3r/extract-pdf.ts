import "server-only";

import { PDFParse } from "pdf-parse";
import { K0R34D3R_MAX_PDF_BYTES } from "@/lib/arcane-tools/k0r34d3r/types";
import { trimExtractedTextForMvp } from "@/lib/arcane-tools/k0r34d3r/text-utils";
import { ALLOWED_PDF_EXTENSIONS, ALLOWED_PDF_MIMES } from "@/lib/arcane-tools/k0r34d3r/constants";

export type PdfExtractResult =
  | { ok: true; text: string; pageCount: number }
  | { ok: false; error: string };

export function validatePdfUpload(file: { name: string; type: string; size: number }):
  | { ok: true }
  | { ok: false; error: string } {
  if (!file || file.size === 0) {
    return { ok: false, error: "PDF file is required." };
  }
  if (file.size > K0R34D3R_MAX_PDF_BYTES) {
    return { ok: false, error: "PDF exceeds 10 MB limit." };
  }
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  if (!ALLOWED_PDF_EXTENSIONS.has(ext)) {
    return { ok: false, error: "Unsupported file type. Use .pdf." };
  }
  if (file.type && !ALLOWED_PDF_MIMES.has(file.type)) {
    return { ok: false, error: `Unsupported PDF MIME type (${file.type}).` };
  }
  return { ok: true };
}

export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<PdfExtractResult> {
  let parser: PDFParse | null = null;
  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    const text = trimExtractedTextForMvp(result.text ?? "");
    if (!text) {
      return {
        ok: false,
        error:
          "The Reader could not extract readable text from this PDF. Scanned/image-only PDFs may need OCR, which is not part of this MVP.",
      };
    }
    return { ok: true, text, pageCount: result.total ?? result.pages.length };
  } catch {
    return {
      ok: false,
      error:
        "The Reader could not extract readable text from this PDF. Scanned/image-only PDFs may need OCR, which is not part of this MVP.",
    };
  } finally {
    if (parser) {
      await parser.destroy().catch(() => undefined);
    }
  }
}
