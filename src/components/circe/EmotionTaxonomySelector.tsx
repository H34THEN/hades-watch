"use client";

import { useMemo, useState } from "react";
import type { TaxonomyTreeNode } from "@/lib/circe/taxonomy";
import { QUICK_TONE_OPTIONS } from "@/lib/circe/taxonomy";
import type { CirceCheckInDraft } from "@/lib/circe/types";
import { MAX_SECONDARY_EMOTION_TAGS } from "@/lib/circe/types";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

interface EmotionTaxonomySelectorProps {
  tree: TaxonomyTreeNode[];
  secondaryOptions: string[];
  value: Pick<
    CirceCheckInDraft,
    "emotionL1" | "emotionL2" | "emotionL3" | "emotionalTone" | "secondaryEmotionTags"
  >;
  onChange: (patch: Partial<CirceCheckInDraft>) => void;
}

export function EmotionTaxonomySelector({
  tree,
  secondaryOptions,
  value,
  onChange,
}: EmotionTaxonomySelectorProps) {
  const [search, setSearch] = useState("");
  const [showSecondary, setShowSecondary] = useState(false);

  const selectedL1 = tree.find((n) => n.l1 === value.emotionL1);
  const selectedL2 = selectedL1?.l2Groups.find((g) => g.l2 === value.emotionL2);

  const filteredL1 = useMemo(() => {
    if (!search.trim()) return tree;
    const q = search.toLowerCase();
    return tree.filter(
      (n) =>
        n.l1.toLowerCase().includes(q) ||
        n.l2Groups.some(
          (g) =>
            g.l2.toLowerCase().includes(q) || g.l3Options.some((l3) => l3.toLowerCase().includes(q)),
        ),
    );
  }, [tree, search]);

  function selectQuick(option: string) {
    onChange({
      emotionL1: undefined,
      emotionL2: undefined,
      emotionL3: undefined,
      emotionalTone: option,
    });
  }

  function toggleSecondary(tag: string) {
    const current = value.secondaryEmotionTags ?? [];
    if (current.includes(tag)) {
      onChange({ secondaryEmotionTags: current.filter((t) => t !== tag) });
      return;
    }
    if (current.length >= MAX_SECONDARY_EMOTION_TAGS) return;
    onChange({ secondaryEmotionTags: [...current, tag] });
  }

  const summary =
    value.emotionalTone && QUICK_TONE_OPTIONS.includes(value.emotionalTone as (typeof QUICK_TONE_OPTIONS)[number])
      ? value.emotionalTone
      : [value.emotionL3, value.emotionL2, value.emotionL1].filter(Boolean).join(" · ") || "None selected yet";

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        What emotional tone is nearby? You can choose Not Sure. No need to make it exact — a broad signal is
        enough.
      </p>

      <input
        type="search"
        placeholder="Search tones…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border border-border bg-background/60 px-3 py-2.5 text-sm"
      />

      <div className={styles.chipGrid}>
        {QUICK_TONE_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            className={cn(styles.chip, value.emotionalTone === opt && styles.chipSelected)}
            onClick={() => selectQuick(opt)}
          >
            {opt}
          </button>
        ))}
      </div>

      {!value.emotionalTone || !QUICK_TONE_OPTIONS.includes(value.emotionalTone as (typeof QUICK_TONE_OPTIONS)[number]) ? (
        <>
          <div>
            <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">L1 family</p>
            <div className={styles.chipGrid}>
              {filteredL1.map((node) => (
                <button
                  key={node.l1}
                  type="button"
                  className={cn(styles.chip, styles.chipL1, value.emotionL1 === node.l1 && styles.chipSelected)}
                  onClick={() =>
                    onChange({
                      emotionL1: node.l1,
                      emotionL2: undefined,
                      emotionL3: undefined,
                      emotionalTone: undefined,
                    })
                  }
                >
                  {node.l1}
                </button>
              ))}
            </div>
          </div>

          {selectedL1 ? (
            <div>
              <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">L2</p>
              <div className={styles.chipGrid}>
                {selectedL1.l2Groups.map((g) => (
                  <button
                    key={g.l2}
                    type="button"
                    className={cn(styles.chip, value.emotionL2 === g.l2 && styles.chipSelected)}
                    onClick={() =>
                      onChange({ emotionL2: g.l2, emotionL3: undefined, emotionalTone: undefined })
                    }
                  >
                    {g.l2}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {selectedL2 ? (
            <div>
              <p className="mb-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">L3 tone</p>
              <div className={styles.chipGrid}>
                {selectedL2.l3Options.map((l3) => (
                  <button
                    key={l3}
                    type="button"
                    className={cn(styles.chip, value.emotionL3 === l3 && styles.chipSelected)}
                    onClick={() =>
                      onChange({ emotionL3: l3, emotionalTone: undefined })
                    }
                  >
                    {l3}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </>
      ) : null}

      <div className={`${styles.panel} rounded-sm p-3 text-sm`}>
        <p className="font-mono text-[10px] tracking-widest text-primary uppercase">Selected</p>
        <p className="mt-1">{summary}</p>
      </div>

      <div>
        <button
          type="button"
          className="text-sm text-primary underline-offset-2 hover:underline"
          onClick={() => setShowSecondary((s) => !s)}
        >
          {showSecondary ? "Hide secondary tones" : "Any secondary tones nearby? (optional)"}
        </button>
        {showSecondary ? (
          <div className="mt-3">
            <p className="mb-2 text-xs text-muted-foreground">Optional. One signal is enough. Up to {MAX_SECONDARY_EMOTION_TAGS}.</p>
            <div className={styles.chipGrid}>
              {secondaryOptions.slice(0, 40).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={cn(
                    styles.chip,
                    value.secondaryEmotionTags?.includes(tag) && styles.chipSelected,
                  )}
                  onClick={() => toggleSecondary(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
