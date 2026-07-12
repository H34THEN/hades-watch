import { join } from "path";

export const K0R34D3R_UPLOAD_DIR =
  process.env.K0R34D3R_UPLOAD_DIR ?? join(process.cwd(), "storage/uploads/k0r34d3r");

export const ALLOWED_PDF_EXTENSIONS = new Set([".pdf"]);
export const ALLOWED_EPUB_EXTENSIONS = new Set([".epub"]);

export const ALLOWED_PDF_MIMES = new Set([
  "application/pdf",
  "application/x-pdf",
  "application/octet-stream",
]);

export const ALLOWED_EPUB_MIMES = new Set([
  "application/epub+zip",
  "application/x-epub+zip",
  "application/zip",
  "application/octet-stream",
]);
