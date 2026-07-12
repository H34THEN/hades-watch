import type { K0R34D3RChunk, K0R34D3RSettings, K0R34D3RToken } from "@/lib/arcane-tools/k0r34d3r/types";
import { normalizeReaderText } from "@/lib/arcane-tools/k0r34d3r/text-utils";

const COMMA_LIKE = /[,;:]/;
const SENTENCE_END = /[.!?]/;

function pauseMultiplierForToken(text: string): number {
  if (SENTENCE_END.test(text)) return 1.8;
  if (COMMA_LIKE.test(text)) return 1.35;
  return 1;
}

export function tokenizeForK0R34D3R(text: string): K0R34D3RToken[] {
  const normalized = normalizeReaderText(text);
  if (!normalized) return [];

  const tokens: K0R34D3RToken[] = [];
  let index = 0;
  const paragraphs = normalized.split(/\n\n+/);

  for (let p = 0; p < paragraphs.length; p++) {
    const paragraph = paragraphs[p]?.trim();
    if (!paragraph) continue;

    const parts = paragraph.match(/[\w'’-]+|[^\w\s'’-]+/g) ?? [];
    for (const part of parts) {
      if (!part.trim()) continue;
      const isWord = /^[\w'’-]+$/u.test(part);
      tokens.push({
        text: part,
        index: index++,
        kind: isWord ? "word" : "punctuation",
        pauseMultiplier: isWord ? 1 : pauseMultiplierForToken(part),
      });
    }

    if (p < paragraphs.length - 1) {
      tokens.push({
        text: "",
        index: index++,
        kind: "paragraph_break",
        pauseMultiplier: 2.2,
      });
    }
  }

  return tokens;
}

export function chunkK0R34D3RTokens(tokens: K0R34D3RToken[], chunkSize: 1 | 2 | 3): K0R34D3RChunk[] {
  const chunks: K0R34D3RChunk[] = [];
  let buffer: K0R34D3RToken[] = [];
  let chunkIndex = 0;

  const flush = (endsParagraph = false) => {
    if (buffer.length === 0) return;
    const text = buffer.map((t) => t.text).join("");
    const wordCount = buffer.filter((t) => t.kind === "word").length;
    const trailing = buffer[buffer.length - 1];
    const pauseMultiplier =
      trailing?.kind === "paragraph_break"
        ? 2.2
        : trailing?.kind === "punctuation"
          ? trailing.pauseMultiplier
          : 1;
    chunks.push({
      text,
      index: chunkIndex++,
      wordCount: Math.max(wordCount, 1),
      pauseMultiplier,
      endsParagraph,
    });
    buffer = [];
  };

  for (const token of tokens) {
    if (token.kind === "paragraph_break") {
      flush(true);
      chunks.push({
        text: "···",
        index: chunkIndex++,
        wordCount: 0,
        pauseMultiplier: 2.2,
        endsParagraph: true,
      });
      continue;
    }

    buffer.push(token);

    if (token.kind === "word") {
      const wordsInBuffer = buffer.filter((t) => t.kind === "word").length;
      if (wordsInBuffer >= chunkSize) {
        flush();
      }
    } else if (token.kind === "punctuation" && SENTENCE_END.test(token.text)) {
      flush();
    }
  }

  flush();
  return chunks.filter((c) => c.text.length > 0);
}

export function getK0R34D3RDelay(chunk: K0R34D3RChunk, settings: K0R34D3RSettings): number {
  const words = Math.max(chunk.wordCount, 1);
  const base = (60000 / settings.wpm) * words;
  if (!settings.punctuationPause) return base;
  return base * chunk.pauseMultiplier;
}

export function buildChunksFromText(text: string, settings: Pick<K0R34D3RSettings, "chunkSize">): K0R34D3RChunk[] {
  const tokens = tokenizeForK0R34D3R(text);
  return chunkK0R34D3RTokens(tokens, settings.chunkSize);
}
