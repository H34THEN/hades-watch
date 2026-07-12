export type K0R34D3RSourceType =
  | "pasted_text"
  | "pdf_upload"
  | "epub_upload"
  | "article_link";

export type K0R34D3RTokenKind = "word" | "punctuation" | "paragraph_break";

export type K0R34D3RToken = {
  text: string;
  index: number;
  kind: K0R34D3RTokenKind;
  pauseMultiplier: number;
};

export type K0R34D3RChunk = {
  text: string;
  index: number;
  wordCount: number;
  pauseMultiplier: number;
  endsParagraph: boolean;
};

export type K0R34D3RTextSize = "standard" | "large" | "ritual";

export type K0R34D3RSettings = {
  wpm: number;
  chunkSize: 1 | 2 | 3;
  punctuationPause: boolean;
  textSize: K0R34D3RTextSize;
  lowStimulation: boolean;
  highContrast: boolean;
};

export type K0R34D3RReaderStatus = "empty" | "loaded" | "playing" | "paused" | "complete";

export type K0R34D3RReaderState = {
  status: K0R34D3RReaderStatus;
  currentIndex: number;
  totalChunks: number;
};

export type K0R34D3RReadingItemSummary = {
  id: string;
  title: string;
  sourceType: K0R34D3RSourceType;
  sourceUrl: string | null;
  wordCount: number;
  characterCount: number;
  currentChunkIndex: number;
  textPreview: string | null;
  createdAt: string;
  updatedAt: string;
};

export type K0R34D3RReadingItemDetail = K0R34D3RReadingItemSummary & {
  extractedText: string | null;
};

export const K0R34D3R_MOTTO = "The Archive feeds the signal one fragment at a time.";

export const K0R34D3R_PRIVACY =
  "Your pasted text and uploaded documents are processed for this reader. Save only what you want kept on your Hades Watch account. Do not paste secrets, passwords, private records, or anything you do not want visible on this screen.";

export const K0R34D3R_SHELF_FULL =
  "The reader shelf holds 5 saved signals. Delete one to save another.";

export const DEFAULT_K0R34D3R_SETTINGS: K0R34D3RSettings = {
  wpm: 220,
  chunkSize: 1,
  punctuationPause: true,
  textSize: "standard",
  lowStimulation: false,
  highContrast: false,
};

export const K0R34D3R_WPM_MIN = 60;
export const K0R34D3R_WPM_MAX = 700;
export const K0R34D3R_WPM_STEP = 10;
export const K0R34D3R_MAX_SAVED_ITEMS = 5;
export const K0R34D3R_MAX_PDF_BYTES = 10 * 1024 * 1024;
export const K0R34D3R_MAX_EPUB_BYTES = 20 * 1024 * 1024;
export const K0R34D3R_MAX_EXTRACTED_CHARS = 500_000;
export const K0R34D3R_MAX_ARTICLE_CHARS = 200_000;
export const K0R34D3R_TEXT_PREVIEW_CHARS = 800;
