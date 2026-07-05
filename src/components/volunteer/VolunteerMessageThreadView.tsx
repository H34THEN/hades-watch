"use client";

import { useState, useTransition } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { sendVolunteerMessageAction } from "@/lib/actions/volunteer-board";
import { volunteerDisplayName } from "@/lib/volunteer/display";
import styles from "@/components/mmo/text-mmo.module.css";

type MessageRow = {
  id: string;
  body: string;
  createdAt: Date;
  sender: {
    id: string;
    name: string | null;
    email: string;
    character?: { callsign: string | null } | null;
    forumProfile?: { displayName: string | null } | null;
  };
};

export function VolunteerMessageThreadView({
  threadId,
  messages,
  currentUserId,
}: {
  threadId: string;
  messages: MessageRow[];
  currentUserId: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await sendVolunteerMessageAction(formData);
      if (!result.success) setError(result.error ?? "Could not send message.");
    });
  }

  return (
    <div className="space-y-4">
      <SystemAlert
        title="Safe contact relay"
        message="Messages stay on-platform. Do not share phone numbers, addresses, passwords, or private documents."
        variant="info"
      />
      <div className="max-h-[480px] space-y-3 overflow-y-auto rounded-lg border border-border/60 p-4">
        {messages.length === 0 ? (
          <p className="font-mono text-sm text-muted-foreground">No messages yet.</p>
        ) : (
          messages.map((msg) => (
            <article
              key={msg.id}
              className={
                msg.sender.id === currentUserId
                  ? "ml-4 border-l-2 border-primary/40 pl-3"
                  : "mr-4 border-l-2 border-muted pl-3"
              }
            >
              <p className="font-mono text-[10px] text-muted-foreground">
                {volunteerDisplayName(msg.sender)} · {new Date(msg.createdAt).toLocaleString()}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{msg.body}</p>
            </article>
          ))
        )}
      </div>
      <form action={handleSubmit} className="space-y-3">
        <input type="hidden" name="threadId" value={threadId} />
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="vm-body">
            Message
          </label>
          <textarea id="vm-body" name="body" className={styles.textarea} required maxLength={4000} rows={3} />
        </div>
        {error ? <SystemAlert title="Message blocked" message={error} variant="error" /> : null}
        <CommandButton type="submit" size="sm" disabled={pending}>
          {pending ? "Sending..." : "Send Signal"}
        </CommandButton>
      </form>
    </div>
  );
}
