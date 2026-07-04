"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { executeArchivistQuickAction } from "@/lib/actions/archivist-feed";
import type {
  ArchivistActionFeedItem,
  ArchivistFeedStats,
  ArchivistHandledAction,
  ArchivistQuickAction,
  ArchivistQuickActionType,
} from "@/lib/admin/archivist-action-feed";
import styles from "@/components/admin/archivist-feed.module.css";

interface ArchivistActionFeedClientProps {
  items: ArchivistActionFeedItem[];
  stats: ArchivistFeedStats;
  handledActions: ArchivistHandledAction[];
}

const FILTERS = [
  "all",
  "urgent",
  "rewards",
  "missions",
  "dead",
  "archive",
  "net",
  "community",
  "moderation",
  "reports",
] as const;

export function ArchivistActionFeedClient({
  items,
  stats,
  handledActions,
}: ArchivistActionFeedClientProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [glitchingIds, setGlitchingIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ title: string; detail?: string } | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [notePrompt, setNotePrompt] = useState<{
    item: ArchivistActionFeedItem;
    action: ArchivistQuickAction;
  } | null>(null);
  const [noteText, setNoteText] = useState("");

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (completedIds.has(item.id)) return false;
      if (filter === "all") return true;
      if (filter === "urgent") return item.priority === "urgent" || item.priority === "high";
      if (filter === "rewards") return item.category === "Rewards";
      if (filter === "missions") return item.category === "Missions";
      if (filter === "dead") return item.category === "Dead Drops";
      if (filter === "reports") return item.category === "Moderation";
      return item.category.toLowerCase().includes(filter);
    });
  }, [items, completedIds, filter]);

  function confirmSuccess(item: ArchivistActionFeedItem, detailMessage?: string) {
    setGlitchingIds((prev) => new Set(prev).add(item.id));
    setToast({
      title: "ACTION CONFIRMED // SIGNAL HANDLED",
      detail: detailMessage ?? "Archivist action logged. The signal has been handled.",
    });

    window.setTimeout(() => {
      setCompletedIds((prev) => new Set(prev).add(item.id));
      setGlitchingIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
      router.refresh();
    }, 650);

    window.setTimeout(() => setToast(null), 4200);
  }

  function runAction(item: ArchivistActionFeedItem, actionDef: ArchivistQuickAction) {
    const action = actionDef.action;

    if (action === "open" && item.targetUrl) {
      router.push(item.targetUrl);
      return;
    }

    if (actionDef.requiresNote && !notePrompt) {
      setNotePrompt({ item, action: actionDef });
      setNoteText("");
      return;
    }

    const note = actionDef.requiresNote ? noteText : undefined;
    setNotePrompt(null);

    startTransition(async () => {
      const result = await executeArchivistQuickAction(
        item.sourceType,
        item.sourceId,
        action as ArchivistQuickActionType,
        note,
      );
      if (!result.success) {
        setToast({ title: "ACTION BLOCKED", detail: result.error ?? "Action failed." });
        if (result.stale) router.refresh();
        window.setTimeout(() => setToast(null), 4200);
        return;
      }

      confirmSuccess(item, result.detail?.message ?? result.message);
      setNoteText("");
    });
  }

  return (
    <div className={styles.archivistShell}>
      <div className={styles.statsRow}>
        <div className={styles.statChip}>
          <p className={styles.statLabel}>Pending</p>
          <p className={styles.statValue}>{stats.total}</p>
        </div>
        <div className={styles.statChip}>
          <p className={styles.statLabel}>Pending Rewards</p>
          <p className={styles.statValue}>{stats.pendingRewards}</p>
        </div>
        <div className={styles.statChip}>
          <p className={styles.statLabel}>Pending Missions</p>
          <p className={styles.statValue}>{stats.missionSubmissions}</p>
        </div>
        <div className={styles.statChip}>
          <p className={styles.statLabel}>Pending Dead Drops</p>
          <p className={styles.statValue}>{stats.mmoDeadDrops}</p>
        </div>
        <div className={styles.statChip}>
          <p className={styles.statLabel}>High Priority</p>
          <p className={styles.statValue}>{stats.highPriority}</p>
        </div>
        <div className={styles.statChip}>
          <p className={styles.statLabel}>Handled Today</p>
          <p className={styles.statValue}>{stats.handledToday}</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <CommandButton
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            onClick={() => setFilter(f)}
          >
            {f}
          </CommandButton>
        ))}
      </div>

      <div className={styles.feedGrid}>
        <div className="min-w-0 space-y-4">
          {visibleItems.length === 0 ? (
            <TerminalPanel title="archivist.relay.empty">
              <p className="font-mono text-sm text-muted-foreground">
                No active relay signals in this filter.
              </p>
            </TerminalPanel>
          ) : (
            visibleItems.map((item) => (
              <article
                key={item.id}
                className={`${styles.actionCard} ${item.priority === "urgent" ? styles.actionCardUrgent : ""} ${glitchingIds.has(item.id) ? styles.actionCardGlitchAway : ""} ${completedIds.has(item.id) ? styles.actionCardCompleted : ""}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={styles.sourceChip}>{item.category}</span>
                  <span
                    className={`${styles.sourceChip} ${item.priority === "urgent" ? styles.priorityUrgent : item.priority === "high" ? styles.priorityHigh : ""}`}
                  >
                    {item.priority}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {item.createdAt.toLocaleString()}
                  </span>
                </div>
                <h3 className="mt-2 font-mono text-sm font-semibold uppercase text-primary">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.summary}</p>
                {item.safePreview ? (
                  <p className="mt-2 font-mono text-[10px] text-primary/70">{item.safePreview}</p>
                ) : null}
                {item.actorName && (
                  <p className="mt-2 font-mono text-[10px] text-muted-foreground">From: {item.actorName}</p>
                )}

                {notePrompt?.item.id === item.id ? (
                  <div className={styles.noteBox}>
                    <label className={styles.noteLabel} htmlFor={`note-${item.id}`}>
                      Review note (required)
                    </label>
                    <textarea
                      id={`note-${item.id}`}
                      className={styles.noteInput}
                      rows={3}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Safe review note for audit log — not shown publicly."
                    />
                    <div className={styles.actionButtons}>
                      <CommandButton
                        size="sm"
                        disabled={pending || !noteText.trim()}
                        onClick={() => runAction(item, notePrompt.action)}
                      >
                        Confirm {notePrompt.action.label}
                      </CommandButton>
                      <CommandButton size="sm" variant="outline" onClick={() => setNotePrompt(null)}>
                        Cancel
                      </CommandButton>
                    </div>
                  </div>
                ) : (
                  <div className={styles.actionButtons}>
                    {item.actions.map((a) => (
                      <CommandButton
                        key={a.action}
                        size="sm"
                        variant={
                          a.dangerous ? "destructive" : a.action === "open" ? "outline" : "default"
                        }
                        disabled={pending || a.enabled === false}
                        title={a.disabledReason}
                        onClick={() => runAction(item, a)}
                      >
                        {a.label}
                      </CommandButton>
                    ))}
                    {item.targetUrl ? (
                      <Link href={item.targetUrl}>
                        <CommandButton size="sm" variant="outline">
                          Source Page
                        </CommandButton>
                      </Link>
                    ) : null}
                  </div>
                )}
              </article>
            ))
          )}
        </div>

        <aside className={styles.sidePanel}>
          <TerminalPanel title="archivist.handled.recent">
            {handledActions.length === 0 ? (
              <p className="text-xs text-muted-foreground">No handled actions logged yet today.</p>
            ) : (
              <ul className={styles.handledList}>
                {handledActions.map((h) => (
                  <li key={h.id} className={styles.handledItem}>
                    <p className={styles.handledTitle}>{h.title}</p>
                    <p className={styles.handledMeta}>
                      {h.actionType} · {h.sourceType}
                      {h.newStatus ? ` → ${h.newStatus}` : ""}
                    </p>
                    <p className={styles.handledMeta}>
                      {h.actorName} · {new Date(h.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </TerminalPanel>

          <TerminalPanel title="archivist.doctrine" className="mt-4">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Process signals lawfully. Do not approve harassment, targeting, evasion advice, or unsafe
              real-world tactics. Private proof and contact details stay out of public views. When in
              doubt, open the source review page.
            </p>
          </TerminalPanel>

          <TerminalPanel title="archivist.relay.links" className="mt-4">
            <ul className="space-y-1 font-mono text-xs">
              <li>
                <Link href="/admin/rewards" className="text-primary hover:underline">
                  Reward console
                </Link>
              </li>
              <li>
                <Link href="/admin/missions" className="text-primary hover:underline">
                  Mission admin
                </Link>
              </li>
              <li>
                <Link href="/admin/mmo-submissions" className="text-primary hover:underline">
                  MMO submissions
                </Link>
              </li>
              <li>
                <Link href="/admin/archive" className="text-primary hover:underline">
                  Archive moderation
                </Link>
              </li>
              <li>
                <Link href="/moderation" className="text-primary hover:underline">
                  Moderation console
                </Link>
              </li>
            </ul>
          </TerminalPanel>
        </aside>
      </div>

      {toast ? (
        <div className={styles.toast} role="status">
          <p className={styles.toastTitle}>{toast.title}</p>
          {toast.detail ? <p className={styles.toastDetail}>{toast.detail}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
