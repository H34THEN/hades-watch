"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import {
  addAuxiliaryPanzerSessionNoteAction,
  deleteAuxiliaryPanzerSessionNoteAction,
} from "@/lib/actions/auxiliary-panzer";
import type { AuxiliaryPanzerSessionNote } from "@/lib/arcane-tools/auxiliary-panzer/types";

type Props = {
  characterId: string;
  notes: AuxiliaryPanzerSessionNote[];
};

export function SessionNotesPanel({ characterId, notes }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function addNote() {
    setError(null);
    if (!body.trim()) {
      setError("Note body is required.");
      return;
    }
    startTransition(async () => {
      const result = await addAuxiliaryPanzerSessionNoteAction(characterId, {
        title: title || undefined,
        body,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setTitle("");
      setBody("");
      setTags("");
      router.refresh();
    });
  }

  function removeNote(noteId: string) {
    if (!confirm("Delete this session note?")) return;
    startTransition(async () => {
      const result = await deleteAuxiliaryPanzerSessionNoteAction(characterId, noteId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <section className={`${styles.panel} rounded-sm`}>
        <h2 className={styles.sectionLabel}>Quick Session Note</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Private field notes for your dossier. Not shared publicly.
        </p>
        <label className="mt-4 block">
          <span className={styles.sectionLabel}>Title</span>
          <input
            className={`${styles.input} mt-2 w-full`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Session 3 — Undercity crawl"
          />
        </label>
        <label className="mt-3 block">
          <span className={styles.sectionLabel}>Note</span>
          <textarea
            className={`${styles.input} mt-2 min-h-[8rem] w-full`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What happened at the table…"
          />
        </label>
        <label className="mt-3 block">
          <span className={styles.sectionLabel}>Tags</span>
          <input
            className={`${styles.input} mt-2 w-full`}
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="combat, loot, npc"
          />
        </label>
        <button type="button" className={`${styles.chip} mt-4`} onClick={addNote} disabled={pending}>
          {pending ? "Saving…" : "Add note"}
        </button>
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </section>

      <section className={`${styles.panel} rounded-sm`}>
        <h2 className={styles.sectionLabel}>Session Log</h2>
        {notes.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No session notes yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {notes.map((note) => (
              <li key={note.id} className="border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{note.title || "Session note"}</p>
                    <time className="text-xs text-muted-foreground">
                      {new Date(note.createdAt).toLocaleString()}
                    </time>
                  </div>
                  <button
                    type="button"
                    className={styles.chip}
                    onClick={() => removeNote(note.id)}
                    disabled={pending}
                  >
                    Delete
                  </button>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm">{note.body}</p>
                {note.tags?.length ? (
                  <div className={`${styles.previewStrip} mt-2`}>
                    {note.tags.map((tag) => (
                      <span key={tag} className={styles.previewChip}>
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
