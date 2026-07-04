"use client";

import type { NetNeighborPublicCard } from "@/lib/queries/net-neighbors";
import type { NetNeighborLinkEntry, NetNeighborLinksData } from "@/lib/profile/profile-module-data";
import { sanitizeNetNeighborLinks } from "@/lib/profile/profile-module-data";
import { defaultNetNeighborLinksData } from "@/lib/profile/profile-module-templates";
import styles from "@/components/profile/profile-pages.module.css";

interface NetNeighborLinksEditorProps {
  data: NetNeighborLinksData | undefined;
  approvedNeighbors: NetNeighborPublicCard[];
  onChange: (data: NetNeighborLinksData) => void;
}

function entryId() {
  return `nn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function NetNeighborLinksEditor({
  data,
  approvedNeighbors,
  onChange,
}: NetNeighborLinksEditorProps) {
  const current = sanitizeNetNeighborLinks({
    ...defaultNetNeighborLinksData(),
    ...data,
    entries: data?.entries ?? [],
  });

  function update(patch: Partial<NetNeighborLinksData>) {
    onChange(
      sanitizeNetNeighborLinks({
        ...current,
        ...patch,
      }),
    );
  }

  function toggleNeighbor(neighborId: string) {
    const exists = current.entries.some((e) => e.neighborId === neighborId);
    const entries: NetNeighborLinkEntry[] = exists
      ? current.entries.filter((e) => e.neighborId !== neighborId)
      : [...current.entries, { id: entryId(), source: "approved", neighborId }];
    update({ entries });
  }

  function moveEntry(index: number, direction: -1 | 1) {
    const next = [...current.entries];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update({ entries: next });
  }

  function removeEntry(neighborId: string) {
    update({ entries: current.entries.filter((e) => e.neighborId !== neighborId) });
  }

  const selectedIds = new Set(current.entries.map((e) => e.neighborId));

  return (
    <div className={styles.moduleEditor}>
      <label className={styles.themeLabel}>
        Display format
        <select
          className={styles.themeInput}
          value={current.displayMode ?? "button-wall"}
          onChange={(e) =>
            update({
              displayMode: e.target.value as NetNeighborLinksData["displayMode"],
            })
          }
        >
          <option value="list">List</option>
          <option value="button-wall">88×31 button wall</option>
          <option value="banner-stack">Banner stack</option>
          <option value="chips">Compact chips</option>
        </select>
      </label>

      <p className={styles.moduleEditorNote}>
        Select approved Net Neighbors only. Manual link submission relay pending review.
      </p>

      {approvedNeighbors.length === 0 ? (
        <p className={styles.moduleStarterBody}>
          No approved Net Neighbors in the index yet. Visit /net-neighbors after submissions are
          approved.
        </p>
      ) : (
        <ul className={styles.netNeighborPickerList}>
          {approvedNeighbors.map((n) => (
            <li key={n.id} className={styles.netNeighborPickerItem}>
              <label className={styles.netNeighborPickerLabel}>
                <input
                  type="checkbox"
                  checked={selectedIds.has(n.id)}
                  onChange={() => toggleNeighbor(n.id)}
                />
                <span>{n.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {current.entries.length > 0 ? (
        <ol className={styles.netNeighborOrderList}>
          {current.entries.map((entry, index) => {
            const neighbor = approvedNeighbors.find((n) => n.id === entry.neighborId);
            return (
              <li key={entry.id} className={styles.netNeighborOrderItem}>
                <span>{neighbor?.title ?? entry.neighborId}</span>
                <span className={styles.netNeighborOrderActions}>
                  <button type="button" onClick={() => moveEntry(index, -1)} aria-label="Move up">
                    ↑
                  </button>
                  <button type="button" onClick={() => moveEntry(index, 1)} aria-label="Move down">
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeEntry(entry.neighborId)}
                    aria-label="Remove"
                  >
                    ×
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}
    </div>
  );
}
