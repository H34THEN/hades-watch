"use client";

import { enabledContextTags } from "@/lib/arcane-tools/asclepian-atlas/context-tags";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { cn } from "@/lib/utils";

export function AsclepianContextTagPicker({
  selected,
  onChange,
  sensitiveEnabled,
  customTag,
  onCustomTagChange,
}: {
  selected: string[];
  onChange: (tags: string[]) => void;
  sensitiveEnabled: boolean;
  customTag?: string;
  onCustomTagChange?: (v: string) => void;
}) {
  const tags = enabledContextTags(sensitiveEnabled);

  function toggle(id: string) {
    if (selected.includes(id)) onChange(selected.filter((t) => t !== id));
    else onChange([...selected, id]);
  }

  return (
    <div className={styles.formSection}>
      <p className={styles.formLabel}>Context tags (optional)</p>
      <div className={styles.chipRow}>
        {tags.map((t) => (
          <button
            key={t.id}
            type="button"
            className={cn(styles.chip, selected.includes(t.id) && styles.chipSelected)}
            onClick={() => toggle(t.id)}
            aria-pressed={selected.includes(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {onCustomTagChange ? (
        <input
          className={`${styles.input} mt-2`}
          placeholder="Custom tag (optional)"
          value={customTag ?? ""}
          onChange={(e) => onCustomTagChange(e.target.value)}
          maxLength={64}
        />
      ) : null}
    </div>
  );
}
