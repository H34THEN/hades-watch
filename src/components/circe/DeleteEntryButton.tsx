"use client";

import { useRouter } from "next/navigation";
import { deleteCirceEntry } from "@/lib/circe/actions";
import { CommandButton } from "@/components/terminal/CommandButton";
import { useState } from "react";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";

export function DeleteEntryButton({ entryId }: { entryId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  async function handleDelete() {
    if (!confirm) {
      setConfirm(true);
      return;
    }
    setStatus("Deleting…");
    const result = await deleteCirceEntry(entryId);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    setStatus("Entry deleted");
    router.push("/arcane-tools/circe/review");
    router.refresh();
  }

  return (
    <div>
      {status ? <CirceStatusBanner message={status} variant="ok" /> : null}
      <CommandButton variant="secondary" onClick={handleDelete}>
        {confirm ? "Confirm delete" : "Delete entry"}
      </CommandButton>
    </div>
  );
}
