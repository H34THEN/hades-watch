"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import { extractArticleFromUrl } from "@/lib/arcane-tools/k0r34d3r/extract-article";
import { extractTextFromEpubBuffer, validateEpubUpload } from "@/lib/arcane-tools/k0r34d3r/extract-epub";
import { extractTextFromPdfBuffer, validatePdfUpload } from "@/lib/arcane-tools/k0r34d3r/extract-pdf";
import {
  assertK0R34D3RShelfCapacity,
  getK0R34D3RItemForUser,
  listK0R34D3RItems,
} from "@/lib/arcane-tools/k0r34d3r/queries";
import { deleteK0R34D3RFile, saveK0R34D3RFile } from "@/lib/arcane-tools/k0r34d3r/storage";
import {
  buildTextPreview,
  countCharacters,
  countWords,
  sanitizeK0R34D3RTitle,
  trimExtractedTextForMvp,
} from "@/lib/arcane-tools/k0r34d3r/text-utils";
import type { K0R34D3RReadingItemSummary, K0R34D3RSourceType } from "@/lib/arcane-tools/k0r34d3r/types";
import { ALLOWED_EPUB_EXTENSIONS, ALLOWED_PDF_EXTENSIONS } from "@/lib/arcane-tools/k0r34d3r/constants";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

const K0R34D3R_PATH = "/arcane-tools/k0r34d3r";

function revalidateK0R34D3R() {
  revalidatePath(K0R34D3R_PATH);
}

async function createReadingItem(input: {
  userId: string;
  title: string;
  sourceType: K0R34D3RSourceType;
  text: string;
  sourceUrl?: string | null;
  originalFileName?: string | null;
  mimeType?: string | null;
  fileSizeBytes?: number | null;
  storageKey?: string | null;
  metadataJson?: Prisma.InputJsonValue;
}) {
  await assertK0R34D3RShelfCapacity(input.userId);
  const extractedText = trimExtractedTextForMvp(input.text);
  if (!extractedText) {
    throw new Error("No readable text to save.");
  }

  const item = await prisma.k0R34D3RReadingItem.create({
    data: {
      userId: input.userId,
      title: sanitizeK0R34D3RTitle(input.title),
      sourceType: input.sourceType,
      sourceUrl: input.sourceUrl ?? null,
      originalFileName: input.originalFileName ?? null,
      mimeType: input.mimeType ?? null,
      fileSizeBytes: input.fileSizeBytes ?? null,
      storageKey: input.storageKey ?? null,
      extractedText,
      textPreview: buildTextPreview(extractedText),
      wordCount: countWords(extractedText),
      characterCount: countCharacters(extractedText),
      metadataJson: input.metadataJson ?? undefined,
    },
  });

  revalidateK0R34D3R();
  return item;
}

export async function extractK0R34D3RPdfAction(formData: FormData): Promise<
  ActionResult<{ text: string; pageCount: number }>
> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { ok: false, error: "PDF file is required." };
  }

  const validation = validatePdfUpload(file);
  if (!validation.ok) return { ok: false, error: validation.error };

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await extractTextFromPdfBuffer(buffer);
  if (!result.ok) return { ok: false, error: result.error };

  return { ok: true, data: { text: result.text, pageCount: result.pageCount } };
}

export async function extractK0R34D3REpubAction(formData: FormData): Promise<
  ActionResult<{ text: string; chapterCount: number }>
> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { ok: false, error: "EPUB file is required." };
  }

  const validation = validateEpubUpload(file);
  if (!validation.ok) return { ok: false, error: validation.error };

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await extractTextFromEpubBuffer(buffer);
  if (!result.ok) return { ok: false, error: result.error };

  return { ok: true, data: { text: result.text, chapterCount: result.chapterCount } };
}

export async function extractK0R34D3RArticleAction(input: {
  url: string;
}): Promise<ActionResult<{ title: string | null; text: string; sourceUrl: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const result = await extractArticleFromUrl(input.url);
  if (!result.ok) return { ok: false, error: result.error };

  return {
    ok: true,
    data: { title: result.title, text: result.text, sourceUrl: result.sourceUrl },
  };
}

export async function saveK0R34D3RTextItemAction(input: {
  title?: string;
  text: string;
  sourceType?: K0R34D3RSourceType;
  sourceUrl?: string | null;
}): Promise<ActionResult<{ itemId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  try {
    const item = await createReadingItem({
      userId: auth.id,
      title: input.title?.trim() || "Pasted signal",
      sourceType: input.sourceType ?? "pasted_text",
      text: input.text,
      sourceUrl: input.sourceUrl ?? null,
    });
    return { ok: true, data: { itemId: item.id } };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not save item." };
  }
}

export async function saveK0R34D3RPdfItemAction(formData: FormData): Promise<ActionResult<{ itemId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const file = formData.get("file");
  const title = String(formData.get("title") ?? "").trim();
  const extractedText = String(formData.get("extractedText") ?? "");

  if (extractedText.trim()) {
    try {
      const item = await createReadingItem({
        userId: auth.id,
        title: title || (file instanceof File ? file.name.replace(/\.pdf$/i, "") : "PDF signal"),
        sourceType: "pdf_upload",
        text: extractedText,
        originalFileName: file instanceof File ? file.name : null,
        mimeType: file instanceof File ? file.type : "application/pdf",
        fileSizeBytes: file instanceof File ? file.size : null,
      });
      return { ok: true, data: { itemId: item.id } };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "Could not save item." };
    }
  }

  if (!(file instanceof File)) {
    return { ok: false, error: "PDF file is required." };
  }

  const validation = validatePdfUpload(file);
  if (!validation.ok) return { ok: false, error: validation.error };

  const buffer = Buffer.from(await file.arrayBuffer());
  const extracted = await extractTextFromPdfBuffer(buffer);
  if (!extracted.ok) return { ok: false, error: extracted.error };

  try {
    const stored = await saveK0R34D3RFile(buffer, file.name, ALLOWED_PDF_EXTENSIONS);
    const item = await createReadingItem({
      userId: auth.id,
      title: title || file.name.replace(/\.pdf$/i, ""),
      sourceType: "pdf_upload",
      text: extracted.text,
      originalFileName: file.name,
      mimeType: file.type || "application/pdf",
      fileSizeBytes: file.size,
      storageKey: stored.storageKey,
      metadataJson: { pageCount: extracted.pageCount },
    });
    return { ok: true, data: { itemId: item.id } };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not save item." };
  }
}

export async function saveK0R34D3REpubItemAction(formData: FormData): Promise<ActionResult<{ itemId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const file = formData.get("file");
  const title = String(formData.get("title") ?? "").trim();
  const extractedText = String(formData.get("extractedText") ?? "");

  if (extractedText.trim()) {
    try {
      const item = await createReadingItem({
        userId: auth.id,
        title: title || (file instanceof File ? file.name.replace(/\.epub$/i, "") : "EPUB signal"),
        sourceType: "epub_upload",
        text: extractedText,
        originalFileName: file instanceof File ? file.name : null,
        mimeType: file instanceof File ? file.type : "application/epub+zip",
        fileSizeBytes: file instanceof File ? file.size : null,
      });
      return { ok: true, data: { itemId: item.id } };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "Could not save item." };
    }
  }

  if (!(file instanceof File)) {
    return { ok: false, error: "EPUB file is required." };
  }

  const validation = validateEpubUpload(file);
  if (!validation.ok) return { ok: false, error: validation.error };

  const buffer = Buffer.from(await file.arrayBuffer());
  const extracted = await extractTextFromEpubBuffer(buffer);
  if (!extracted.ok) return { ok: false, error: extracted.error };

  try {
    const stored = await saveK0R34D3RFile(buffer, file.name, ALLOWED_EPUB_EXTENSIONS);
    const item = await createReadingItem({
      userId: auth.id,
      title: title || file.name.replace(/\.epub$/i, ""),
      sourceType: "epub_upload",
      text: extracted.text,
      originalFileName: file.name,
      mimeType: file.type || "application/epub+zip",
      fileSizeBytes: file.size,
      storageKey: stored.storageKey,
      metadataJson: { chapterCount: extracted.chapterCount },
    });
    return { ok: true, data: { itemId: item.id } };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not save item." };
  }
}

export async function saveK0R34D3RArticleLinkAction(input: {
  title?: string;
  url: string;
  text?: string;
}): Promise<ActionResult<{ itemId: string }>> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  let title = input.title?.trim() || null;
  let text = input.text?.trim() || "";
  let sourceUrl = input.url.trim();

  if (!text) {
    const extracted = await extractArticleFromUrl(sourceUrl);
    if (!extracted.ok) return { ok: false, error: extracted.error };
    title = title || extracted.title || "Article signal";
    text = extracted.text;
    sourceUrl = extracted.sourceUrl;
  }

  try {
    const item = await createReadingItem({
      userId: auth.id,
      title: title || "Article signal",
      sourceType: "article_link",
      text,
      sourceUrl,
    });
    return { ok: true, data: { itemId: item.id } };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not save item." };
  }
}

export async function getK0R34D3RLibraryAction(): Promise<
  ActionResult<{ items: K0R34D3RReadingItemSummary[]; count: number; max: number }>
> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const items = await listK0R34D3RItems(auth.id);
  return { ok: true, data: { items, count: items.length, max: 5 } };
}

export async function getK0R34D3RItemAction(itemId: string): Promise<
  ActionResult<{ item: Awaited<ReturnType<typeof getK0R34D3RItemForUser>> }>
> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const item = await getK0R34D3RItemForUser(auth.id, itemId);
  if (!item) return { ok: false, error: "Saved signal not found." };
  return { ok: true, data: { item } };
}

export async function updateK0R34D3RItemProgressAction(
  itemId: string,
  currentChunkIndex: number,
): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const safeIndex = Math.max(0, Math.floor(currentChunkIndex));
  const updated = await prisma.k0R34D3RReadingItem.updateMany({
    where: { id: itemId, userId: auth.id, deletedAt: null },
    data: { currentChunkIndex: safeIndex },
  });
  if (updated.count === 0) return { ok: false, error: "Saved signal not found." };

  revalidateK0R34D3R();
  return { ok: true };
}

export async function renameK0R34D3RItemAction(itemId: string, title: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const updated = await prisma.k0R34D3RReadingItem.updateMany({
    where: { id: itemId, userId: auth.id, deletedAt: null },
    data: { title: sanitizeK0R34D3RTitle(title) },
  });
  if (updated.count === 0) return { ok: false, error: "Saved signal not found." };

  revalidateK0R34D3R();
  return { ok: true };
}

export async function deleteK0R34D3RItemAction(itemId: string): Promise<ActionResult> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const item = await prisma.k0R34D3RReadingItem.findFirst({
    where: { id: itemId, userId: auth.id, deletedAt: null },
  });
  if (!item) return { ok: false, error: "Saved signal not found." };

  await deleteK0R34D3RFile(item.storageKey);
  await prisma.k0R34D3RReadingItem.update({
    where: { id: itemId },
    data: { deletedAt: new Date() },
  });

  revalidateK0R34D3R();
  return { ok: true };
}
