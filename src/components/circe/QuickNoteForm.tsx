"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCirceQuickNote } from "@/lib/circe/actions";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";
import { CommandButton } from "@/components/terminal/CommandButton";

export function QuickNoteForm() {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [colorHex, setColorHex] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function handleSave() {
    setStatus("Saving…");
    const result = await createCirceQuickNote({
      note,
      colorHex: colorHex || undefined,
    });
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    setStatus("Saved");
    if (result.data?.entryId) {
      router.push(`/arcane-tools/circe/reflection/${result.data.entryId}`);
    }
  }

  return (
    <div>
      {status ? <CirceStatusBanner message={status} variant={status === "Saved" ? "ok" : "default"} /> : null}
      <p className="mb-4 text-sm text-muted-foreground">A quiet note is allowed.</p>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={5}
        className="mb-4 w-full border border-border bg-background/60 px-3 py-2.5 text-sm"
        placeholder="This is only an observation…"
      />
      <label className="mb-4 block text-sm">
        Optional color (hex)
        <input
          type="text"
          value={colorHex}
          onChange={(e) => setColorHex(e.target.value)}
          placeholder="#553C9A"
          className="mt-1 w-full border border-border bg-background/60 px-3 py-2 text-sm"
        />
      </label>
      <CommandButton onClick={handleSave}>Save private note</CommandButton>
    </div>
  );
}
