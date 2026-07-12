"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/arcane-tools/k0r34d3r/k0r34d3r.module.css";
import oracleStyles from "@/components/arcane-tools/oracle.module.css";
import {
  deleteK0R34D3RItemAction,
  extractK0R34D3RArticleAction,
  extractK0R34D3REpubAction,
  extractK0R34D3RPdfAction,
  getK0R34D3RItemAction,
  renameK0R34D3RItemAction,
  saveK0R34D3RArticleLinkAction,
  saveK0R34D3REpubItemAction,
  saveK0R34D3RPdfItemAction,
  saveK0R34D3RTextItemAction,
  updateK0R34D3RItemProgressAction,
} from "@/lib/actions/k0r34d3r";
import { buildChunksFromText, getK0R34D3RDelay } from "@/lib/arcane-tools/k0r34d3r/tokenize";
import { countCharacters, countWords } from "@/lib/arcane-tools/k0r34d3r/text-utils";
import type {
  K0R34D3RChunk,
  K0R34D3RReadingItemSummary,
  K0R34D3RReaderStatus,
  K0R34D3RSettings,
} from "@/lib/arcane-tools/k0r34d3r/types";
import {
  DEFAULT_K0R34D3R_SETTINGS,
  K0R34D3R_MAX_SAVED_ITEMS,
  K0R34D3R_SHELF_FULL,
  K0R34D3R_WPM_MAX,
  K0R34D3R_WPM_MIN,
  K0R34D3R_WPM_STEP,
} from "@/lib/arcane-tools/k0r34d3r/types";

type InputMode = "paste" | "pdf" | "epub" | "article" | "shelf";

const PREFS_KEYS = {
  wpm: "k0r34d3r:wpm",
  chunkSize: "k0r34d3r:chunkSize",
  punctuationPause: "k0r34d3r:punctuationPause",
  textSize: "k0r34d3r:textSize",
  lowStim: "k0r34d3r:lowStim",
  highContrast: "k0r34d3r:highContrast",
} as const;

function loadSettings(): K0R34D3RSettings {
  if (typeof window === "undefined") return DEFAULT_K0R34D3R_SETTINGS;
  try {
    const wpm = Number(localStorage.getItem(PREFS_KEYS.wpm));
    const chunkSize = Number(localStorage.getItem(PREFS_KEYS.chunkSize));
    return {
      wpm: Number.isFinite(wpm) ? Math.min(K0R34D3R_WPM_MAX, Math.max(K0R34D3R_WPM_MIN, wpm)) : DEFAULT_K0R34D3R_SETTINGS.wpm,
      chunkSize: chunkSize === 2 || chunkSize === 3 ? chunkSize : 1,
      punctuationPause: localStorage.getItem(PREFS_KEYS.punctuationPause) !== "false",
      textSize:
        localStorage.getItem(PREFS_KEYS.textSize) === "large" ||
        localStorage.getItem(PREFS_KEYS.textSize) === "ritual"
          ? (localStorage.getItem(PREFS_KEYS.textSize) as K0R34D3RSettings["textSize"])
          : "standard",
      lowStimulation: localStorage.getItem(PREFS_KEYS.lowStim) === "true",
      highContrast: localStorage.getItem(PREFS_KEYS.highContrast) === "true",
    };
  } catch {
    return DEFAULT_K0R34D3R_SETTINGS;
  }
}

function persistSettings(settings: K0R34D3RSettings) {
  try {
    localStorage.setItem(PREFS_KEYS.wpm, String(settings.wpm));
    localStorage.setItem(PREFS_KEYS.chunkSize, String(settings.chunkSize));
    localStorage.setItem(PREFS_KEYS.punctuationPause, String(settings.punctuationPause));
    localStorage.setItem(PREFS_KEYS.textSize, settings.textSize);
    localStorage.setItem(PREFS_KEYS.lowStim, String(settings.lowStimulation));
    localStorage.setItem(PREFS_KEYS.highContrast, String(settings.highContrast));
  } catch {
    // Ignore storage failures.
  }
}

function statusLabel(status: K0R34D3RReaderStatus): string {
  switch (status) {
    case "empty":
      return "Chamber quiet";
    case "loaded":
      return "Signal loaded";
    case "playing":
      return "Signal moving";
    case "paused":
      return "Signal held";
    case "complete":
      return "Transmission complete";
  }
}

function toSummaryFromDetail(item: {
  id: string;
  title: string;
  sourceType: K0R34D3RReadingItemSummary["sourceType"];
  sourceUrl: string | null;
  wordCount: number;
  characterCount: number;
  currentChunkIndex: number;
  textPreview: string | null;
  createdAt: string;
  updatedAt: string;
}): K0R34D3RReadingItemSummary {
  return {
    id: item.id,
    title: item.title,
    sourceType: item.sourceType,
    sourceUrl: item.sourceUrl,
    wordCount: item.wordCount,
    characterCount: item.characterCount,
    currentChunkIndex: item.currentChunkIndex,
    textPreview: item.textPreview,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function sourceTypeLabel(sourceType: K0R34D3RReadingItemSummary["sourceType"]): string {
  switch (sourceType) {
    case "pasted_text":
      return "Pasted text";
    case "pdf_upload":
      return "PDF";
    case "epub_upload":
      return "EPUB";
    case "article_link":
      return "Article link";
  }
}

export function K0R34D3RApp({
  initialLibrary,
}: {
  initialLibrary: K0R34D3RReadingItemSummary[];
}) {
  const [mode, setMode] = useState<InputMode>("paste");
  const [settings, setSettings] = useState<K0R34D3RSettings>(DEFAULT_K0R34D3R_SETTINGS);
  const [library, setLibrary] = useState(initialLibrary);

  const [pasteText, setPasteText] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [epubFile, setEpubFile] = useState<File | null>(null);
  const [articleUrl, setArticleUrl] = useState("");
  const [articleTitle, setArticleTitle] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [previewText, setPreviewText] = useState("");

  const [loadedText, setLoadedText] = useState("");
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [chunks, setChunks] = useState<K0R34D3RChunk[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<K0R34D3RReaderStatus>("empty");
  const [readerFocused, setReaderFocused] = useState(false);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playingRef = useRef(false);
  const settingsRef = useRef(settings);
  const scheduleNextRef = useRef<(index: number, activeChunks: K0R34D3RChunk[]) => void>(() => {});

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    const loaded = loadSettings();
    // Hydrate reader preferences from localStorage after client mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client preference load
    setSettings(loaded);
  }, []);

  useEffect(() => {
    persistSettings(settings);
  }, [settings]);

  const rebuildChunks = useCallback(
    (text: string, startIndex = 0) => {
      const nextChunks = buildChunksFromText(text, settings);
      setChunks(nextChunks);
      const safeIndex = Math.min(Math.max(0, startIndex), Math.max(nextChunks.length - 1, 0));
      setCurrentIndex(safeIndex);
      setStatus(text ? (safeIndex >= nextChunks.length - 1 && nextChunks.length > 0 ? "loaded" : "loaded") : "empty");
      return { nextChunks, safeIndex };
    },
    [settings],
  );

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const saveProgress = useCallback(async (index: number) => {
    if (!activeItemId) return;
    await updateK0R34D3RItemProgressAction(activeItemId, index);
    setLibrary((prev) =>
      prev.map((item) =>
        item.id === activeItemId ? { ...item, currentChunkIndex: index, updatedAt: new Date().toISOString() } : item,
      ),
    );
  }, [activeItemId]);

  const pauseReader = useCallback(() => {
    playingRef.current = false;
    clearTimer();
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    setStatus((prev) => (prev === "playing" ? "paused" : prev));
    void saveProgress(currentIndex);
  }, [clearTimer, currentIndex, saveProgress]);

  useEffect(() => {
    scheduleNextRef.current = (index: number, activeChunks: K0R34D3RChunk[]) => {
      clearTimer();
      if (!playingRef.current) return;
      if (index >= activeChunks.length) {
        playingRef.current = false;
        setStatus("complete");
        void saveProgress(activeChunks.length > 0 ? activeChunks.length - 1 : 0);
        return;
      }
      const chunk = activeChunks[index];
      if (!chunk) return;
      const delay = getK0R34D3RDelay(chunk, settingsRef.current);
      timerRef.current = setTimeout(() => {
        const nextIndex = index + 1;
        setCurrentIndex(nextIndex);
        if (nextIndex >= activeChunks.length) {
          playingRef.current = false;
          setStatus("complete");
          void saveProgress(activeChunks.length - 1);
          return;
        }
        scheduleNextRef.current(nextIndex, activeChunks);
      }, delay);
    };
  }, [clearTimer, saveProgress]);

  const scheduleNext = useCallback((index: number, activeChunks: K0R34D3RChunk[]) => {
    scheduleNextRef.current(index, activeChunks);
  }, []);

  const playReader = useCallback(() => {
    if (!loadedText || chunks.length === 0) return;
    playingRef.current = true;
    setStatus("playing");
    if (!progressTimerRef.current && activeItemId) {
      progressTimerRef.current = setInterval(() => {
        void saveProgress(currentIndex);
      }, 20_000);
    }
    scheduleNext(currentIndex, chunks);
  }, [activeItemId, chunks, currentIndex, loadedText, saveProgress, scheduleNext]);

  useEffect(() => {
    return () => {
      clearTimer();
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [clearTimer]);

  const applyChunkSettings = useCallback(
    (nextChunkSize: 1 | 2 | 3) => {
      pauseReader();
      const nextSettings = { ...settingsRef.current, chunkSize: nextChunkSize };
      setSettings(nextSettings);
      if (loadedText) {
        const nextChunks = buildChunksFromText(loadedText, nextSettings);
        setChunks(nextChunks);
        setCurrentIndex((idx) => Math.min(idx, Math.max(nextChunks.length - 1, 0)));
      }
    },
    [loadedText, pauseReader],
  );

  const loadSignal = useCallback(
    (text: string, itemId: string | null = null, resumeIndex = 0) => {
      pauseReader();
      const trimmed = text.trim();
      if (!trimmed) {
        setLoadedText("");
        setActiveItemId(null);
        setChunks([]);
        setCurrentIndex(0);
        setStatus("empty");
        return;
      }
      setLoadedText(trimmed);
      setActiveItemId(itemId);
      const { nextChunks, safeIndex } = rebuildChunks(trimmed, resumeIndex);
      setStatus(nextChunks.length ? "loaded" : "empty");
      setMessage("Signal loaded.");
      setError(null);
      if (safeIndex > 0 && nextChunks.length) {
        setCurrentIndex(Math.min(safeIndex, nextChunks.length - 1));
      }
    },
    [pauseReader, rebuildChunks],
  );

  const currentChunk = chunks[currentIndex] ?? null;
  const prevChunk = currentIndex > 0 ? chunks[currentIndex - 1] : null;
  const nextChunkPreview = currentIndex + 1 < chunks.length ? chunks[currentIndex + 1] : null;
  const progressPct = chunks.length ? Math.round(((currentIndex + 1) / chunks.length) * 100) : 0;

  const displayClass =
    settings.textSize === "large"
      ? styles.readerDisplayLarge
      : settings.textSize === "ritual"
        ? styles.readerDisplayRitual
        : styles.readerDisplayStandard;

  const shellClass = [
    settings.lowStimulation ? styles.lowStim : "",
    settings.highContrast ? styles.highContrast : "",
  ]
    .filter(Boolean)
    .join(" ");

  const shelfFull = library.length >= K0R34D3R_MAX_SAVED_ITEMS;

  async function handleSaveText() {
    setError(null);
    setBusy(true);
    const result = await saveK0R34D3RTextItemAction({ text: pasteText || extractedText || previewText });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage("Saved to shelf.");
    const itemResult = await getK0R34D3RItemAction(result.data!.itemId);
    if (itemResult.ok && itemResult.data?.item) {
      const item = itemResult.data.item;
      setLibrary((prev) => [toSummaryFromDetail(item), ...prev]);
      loadSignal(item.extractedText ?? pasteText, item.id, 0);
      setMode("shelf");
    }
  }

  async function handleExtractPdf() {
    if (!pdfFile) return;
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set("file", pdfFile);
    const result = await extractK0R34D3RPdfAction(fd);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setExtractedText(result.data!.text);
    setPreviewText(result.data!.text.slice(0, 4000));
    setMessage("PDF text extracted.");
  }

  async function handleExtractEpub() {
    if (!epubFile) return;
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set("file", epubFile);
    const result = await extractK0R34D3REpubAction(fd);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setExtractedText(result.data!.text);
    setPreviewText(result.data!.text.slice(0, 4000));
    setMessage("EPUB text extracted.");
  }

  async function handleExtractArticle() {
    setBusy(true);
    setError(null);
    const result = await extractK0R34D3RArticleAction({ url: articleUrl });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setArticleTitle(result.data!.title ?? "");
    setExtractedText(result.data!.text);
    setPreviewText(result.data!.text.slice(0, 4000));
    setArticleUrl(result.data!.sourceUrl);
    setMessage("Article extracted.");
  }

  async function handleSavePdf() {
    setBusy(true);
    setError(null);
    const fd = new FormData();
    if (pdfFile) fd.set("file", pdfFile);
    if (extractedText) fd.set("extractedText", extractedText);
    const result = await saveK0R34D3RPdfItemAction(fd);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    await refreshItem(result.data!.itemId);
  }

  async function handleSaveEpub() {
    setBusy(true);
    setError(null);
    const fd = new FormData();
    if (epubFile) fd.set("file", epubFile);
    if (extractedText) fd.set("extractedText", extractedText);
    const result = await saveK0R34D3REpubItemAction(fd);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    await refreshItem(result.data!.itemId);
  }

  async function handleSaveArticle() {
    setBusy(true);
    setError(null);
    const result = await saveK0R34D3RArticleLinkAction({
      url: articleUrl,
      title: articleTitle || undefined,
      text: extractedText || undefined,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    await refreshItem(result.data!.itemId);
  }

  async function refreshItem(itemId: string) {
    const itemResult = await getK0R34D3RItemAction(itemId);
    if (itemResult.ok && itemResult.data?.item) {
      const item = itemResult.data.item;
      setLibrary((prev) => {
        const filtered = prev.filter((p) => p.id !== item.id);
        return [toSummaryFromDetail(item), ...filtered];
      });
      loadSignal(item.extractedText ?? "", item.id, item.currentChunkIndex);
      setMode("shelf");
      setMessage("Saved to shelf.");
    }
  }

  async function openShelfItem(item: K0R34D3RReadingItemSummary) {
    setBusy(true);
    const result = await getK0R34D3RItemAction(item.id);
    setBusy(false);
    if (!result.ok || !result.data?.item?.extractedText) {
      setError(result.ok ? "No text on this signal." : result.error);
      return;
    }
    loadSignal(result.data.item.extractedText, item.id, item.currentChunkIndex);
  }

  async function handleDeleteItem(itemId: string) {
    if (!confirm("Delete this saved signal from your shelf?")) return;
    const result = await deleteK0R34D3RItemAction(itemId);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setLibrary((prev) => prev.filter((i) => i.id !== itemId));
    if (activeItemId === itemId) {
      loadSignal("");
    }
  }

  async function handleRenameItem(item: K0R34D3RReadingItemSummary) {
    const next = prompt("Rename saved signal", item.title);
    if (!next?.trim()) return;
    const result = await renameK0R34D3RItemAction(item.id, next);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setLibrary((prev) => prev.map((i) => (i.id === item.id ? { ...i, title: next.trim() } : i)));
  }

  const step = useCallback(
    (delta: number) => {
      pauseReader();
      setCurrentIndex((idx) => {
        const next = Math.min(Math.max(0, idx + delta), Math.max(chunks.length - 1, 0));
        void saveProgress(next);
        return next;
      });
      setStatus(loadedText ? "paused" : "empty");
    },
    [chunks.length, loadedText, pauseReader, saveProgress],
  );

  function restartTransmission() {
    pauseReader();
    setCurrentIndex(0);
    setStatus(loadedText ? "loaded" : "empty");
    void saveProgress(0);
  }

  function clearChamber() {
    if (loadedText && !confirm("Clear the current passage from this session?")) return;
    pauseReader();
    setLoadedText("");
    setActiveItemId(null);
    setChunks([]);
    setCurrentIndex(0);
    setStatus("empty");
    setPreviewText("");
    setExtractedText("");
    setMessage(null);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || target?.isContentEditable) return;
      if (!readerFocused && !loadedText) return;

      if (event.key === " " && readerFocused) {
        event.preventDefault();
        if (status === "playing") pauseReader();
        else playReader();
      }
      if (event.key === "ArrowLeft" && readerFocused) {
        event.preventDefault();
        step(-1);
      }
      if (event.key === "ArrowRight" && readerFocused) {
        event.preventDefault();
        step(1);
      }
      if (event.key === "Escape") {
        pauseReader();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [loadedText, pauseReader, playReader, readerFocused, status, step]);

  const activePreview = useMemo(() => {
    if (mode === "paste") return pasteText;
    return extractedText || previewText;
  }, [extractedText, mode, pasteText, previewText]);

  const tabs: { id: InputMode; label: string }[] = [
    { id: "paste", label: "Paste Text" },
    { id: "pdf", label: "Upload PDF" },
    { id: "epub", label: "Upload EPUB" },
    { id: "article", label: "Article Link" },
    { id: "shelf", label: "Saved Shelf" },
  ];

  return (
    <div className={shellClass}>
      <K0R34D3RPanel label="Source chamber">
        <div className={styles.tabRow} role="tablist" aria-label="Input mode">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              className={`${styles.tab} ${mode === tab.id ? styles.tabActive : ""}`}
              onClick={() => setMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mode === "paste" ? (
          <div>
            <label htmlFor="k0r34d3r-paste" className={styles.sectionLabel}>
              Paste passage
            </label>
            <textarea
              id="k0r34d3r-paste"
              className="mt-2 min-h-40 w-full rounded-sm border border-border bg-background/60 p-3 text-sm"
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste transmission, lore, notes, or field text here."
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {countWords(pasteText)} words · {countCharacters(pasteText)} characters
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <CommandButton onClick={() => loadSignal(pasteText)} disabled={!pasteText.trim()}>
                Load Signal
              </CommandButton>
              <CommandButton
                onClick={() => void handleSaveText()}
                disabled={busy || shelfFull || !pasteText.trim()}
              >
                Save to Shelf
              </CommandButton>
              <CommandButton variant="outline" onClick={() => setPasteText("")}>
                Clear Chamber
              </CommandButton>
            </div>
          </div>
        ) : null}

        {mode === "pdf" ? (
          <div>
            <label htmlFor="k0r34d3r-pdf" className={styles.sectionLabel}>
              Upload PDF (max 10 MB)
            </label>
            <input
              id="k0r34d3r-pdf"
              type="file"
              accept=".pdf,application/pdf"
              className="mt-2 block w-full text-sm"
              onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <CommandButton onClick={() => void handleExtractPdf()} disabled={busy || !pdfFile}>
                Extract PDF
              </CommandButton>
              <CommandButton
                onClick={() => loadSignal(extractedText)}
                disabled={!extractedText.trim()}
              >
                Load Signal
              </CommandButton>
              <CommandButton
                onClick={() => void handleSavePdf()}
                disabled={busy || shelfFull || !extractedText.trim()}
              >
                Save to Shelf
              </CommandButton>
            </div>
          </div>
        ) : null}

        {mode === "epub" ? (
          <div>
            <label htmlFor="k0r34d3r-epub" className={styles.sectionLabel}>
              Upload EPUB (max 20 MB)
            </label>
            <input
              id="k0r34d3r-epub"
              type="file"
              accept=".epub,application/epub+zip"
              className="mt-2 block w-full text-sm"
              onChange={(e) => setEpubFile(e.target.files?.[0] ?? null)}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <CommandButton onClick={() => void handleExtractEpub()} disabled={busy || !epubFile}>
                Extract EPUB
              </CommandButton>
              <CommandButton
                onClick={() => loadSignal(extractedText)}
                disabled={!extractedText.trim()}
              >
                Load Signal
              </CommandButton>
              <CommandButton
                onClick={() => void handleSaveEpub()}
                disabled={busy || shelfFull || !extractedText.trim()}
              >
                Save to Shelf
              </CommandButton>
            </div>
          </div>
        ) : null}

        {mode === "article" ? (
          <div>
            <label htmlFor="k0r34d3r-url" className={styles.sectionLabel}>
              Public article URL
            </label>
            <input
              id="k0r34d3r-url"
              type="url"
              className="mt-2 w-full rounded-sm border border-border bg-background/60 p-2 text-sm"
              value={articleUrl}
              onChange={(e) => setArticleUrl(e.target.value)}
              placeholder="https://example.com/article"
            />
            {articleTitle ? (
              <p className="mt-2 text-sm text-muted-foreground">Title: {articleTitle}</p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <CommandButton onClick={() => void handleExtractArticle()} disabled={busy || !articleUrl.trim()}>
                Load Article
              </CommandButton>
              <CommandButton
                onClick={() => loadSignal(extractedText)}
                disabled={!extractedText.trim()}
              >
                Load Signal
              </CommandButton>
              <CommandButton
                onClick={() => void handleSaveArticle()}
                disabled={busy || shelfFull || !articleUrl.trim()}
              >
                Save Article Link
              </CommandButton>
            </div>
            <label htmlFor="k0r34d3r-article-fallback" className={`${styles.sectionLabel} mt-4 block`}>
              Manual paste fallback
            </label>
            <textarea
              id="k0r34d3r-article-fallback"
              className="mt-2 min-h-24 w-full rounded-sm border border-border bg-background/60 p-3 text-sm"
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              placeholder="Paste article text manually if extraction fails."
            />
          </div>
        ) : null}

        {mode === "shelf" ? (
          <div>
            <p className="text-sm text-muted-foreground">
              The shelf holds five signals at a time. Delete one when the Archive gets crowded.
            </p>
            <p className="mt-2 font-mono text-sm">
              {library.length} / {K0R34D3R_MAX_SAVED_ITEMS} saved signals
            </p>
            {shelfFull ? <p className="mt-2 text-sm">{K0R34D3R_SHELF_FULL}</p> : null}
            <div className={`${styles.shelfList} mt-4`}>
              {library.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  The chamber is quiet. Paste a passage, upload a file, or load a link to wake the scroll.
                </p>
              ) : (
                library.map((item) => (
                  <article key={item.id} className={styles.shelfCard}>
                    <p className="font-mono text-sm tracking-wide">{item.title}</p>
                    <p className={styles.shelfMeta}>
                      {sourceTypeLabel(item.sourceType)} · {item.wordCount} words · progress chunk{" "}
                      {item.currentChunkIndex + 1}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <CommandButton onClick={() => void openShelfItem(item)}>Open Saved Signal</CommandButton>
                      <CommandButton variant="outline" onClick={() => void handleRenameItem(item)}>
                        Rename
                      </CommandButton>
                      <CommandButton variant="outline" onClick={() => void handleDeleteItem(item.id)}>
                        Delete Saved Signal
                      </CommandButton>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        ) : null}

        {activePreview && mode !== "shelf" ? (
          <div className={styles.previewBox} aria-label="Text preview">
            {activePreview.slice(0, 4000)}
            {activePreview.length > 4000 ? "…" : ""}
          </div>
        ) : null}

        {message ? <p className="mt-2 text-sm text-primary">{message}</p> : null}
        {error ? <p className={styles.errorText}>{error}</p> : null}
      </K0R34D3RPanel>

      <K0R34D3RPanel label="Reader chamber">
        <div
          className={styles.readerPanel}
          tabIndex={0}
          role="region"
          aria-label="RSVP reader"
          aria-live="polite"
          onFocus={() => setReaderFocused(true)}
          onBlur={() => setReaderFocused(false)}
        >
          {!loadedText ? (
            <p className="text-sm text-muted-foreground">
              The chamber is quiet. Paste a passage, upload a file, or load a link to wake the scroll.
            </p>
          ) : (
            <>
              {prevChunk ? <p className={styles.readerGhost}>{prevChunk.text}</p> : null}
              <p className={`${styles.readerDisplay} ${displayClass}`}>
                {currentChunk?.text ?? "···"}
              </p>
              {nextChunkPreview ? <p className={styles.readerGhost}>{nextChunkPreview.text}</p> : null}
              <p className={styles.statusLine}>{statusLabel(status)}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Fragment {Math.min(currentIndex + 1, chunks.length)} / {chunks.length} ({progressPct}%)
              </p>
              <progress className="mt-2 h-2 w-full" value={progressPct} max={100} aria-label="Reading progress" />
            </>
          )}
        </div>

        <div className={styles.controlRail}>
          <CommandButton
            onClick={() => (status === "playing" ? pauseReader() : playReader())}
            disabled={!loadedText || chunks.length === 0}
            aria-label={status === "playing" ? "Hold Signal" : "Start Signal"}
          >
            {status === "playing" ? "Hold Signal" : "Start Signal"}
          </CommandButton>
          <CommandButton onClick={() => step(-1)} disabled={!loadedText}>
            Previous Fragment
          </CommandButton>
          <CommandButton onClick={() => step(1)} disabled={!loadedText}>
            Next Fragment
          </CommandButton>
          <CommandButton onClick={restartTransmission} disabled={!loadedText}>
            Restart Transmission
          </CommandButton>
          <CommandButton variant="outline" onClick={clearChamber} disabled={!loadedText && !pasteText}>
            Clear Chamber
          </CommandButton>
        </div>

        <div className={styles.controlGroup}>
          <label htmlFor="k0r34d3r-wpm" className={styles.sectionLabel}>
            WPM {settings.wpm}
          </label>
          <input
            id="k0r34d3r-wpm"
            type="range"
            min={K0R34D3R_WPM_MIN}
            max={K0R34D3R_WPM_MAX}
            step={K0R34D3R_WPM_STEP}
            value={settings.wpm}
            onChange={(e) => {
              pauseReader();
              setSettings((s) => ({ ...s, wpm: Number(e.target.value) }));
            }}
          />
          <label htmlFor="k0r34d3r-chunk" className={styles.sectionLabel}>
            Chunk size
          </label>
          <select
            id="k0r34d3r-chunk"
            className="rounded-sm border border-border bg-background/60 p-2 text-sm"
            value={settings.chunkSize}
            onChange={(e) => {
              applyChunkSettings(Number(e.target.value) as 1 | 2 | 3);
            }}
          >
            <option value={1}>1 word</option>
            <option value={2}>2 words</option>
            <option value={3}>3 words</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.punctuationPause}
              onChange={(e) => setSettings((s) => ({ ...s, punctuationPause: e.target.checked }))}
            />
            Punctuation pauses
          </label>
          <label htmlFor="k0r34d3r-text-size" className={styles.sectionLabel}>
            Text size
          </label>
          <select
            id="k0r34d3r-text-size"
            className="rounded-sm border border-border bg-background/60 p-2 text-sm"
            value={settings.textSize}
            onChange={(e) =>
              setSettings((s) => ({ ...s, textSize: e.target.value as K0R34D3RSettings["textSize"] }))
            }
          >
            <option value="standard">Standard</option>
            <option value="large">Large</option>
            <option value="ritual">Ritual</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.lowStimulation}
              onChange={(e) => setSettings((s) => ({ ...s, lowStimulation: e.target.checked }))}
            />
            Low stimulation
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={(e) => setSettings((s) => ({ ...s, highContrast: e.target.checked }))}
            />
            High contrast
          </label>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Reading speed is not a score. Slow it down, enlarge the signal, or pause whenever you need.
        </p>
      </K0R34D3RPanel>
    </div>
  );
}

function K0R34D3RPanel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className={`${oracleStyles.panel} my-6`}>
      <h2 className={oracleStyles.sectionLabel}>{label}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
