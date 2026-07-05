"use client";

import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { deleteOracleReading } from "@/lib/arcane-tools/0rvcl3-actions";

export function DeleteOracleReadingButton({ readingId }: { readingId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!window.confirm("Delete this private reading?")) return;
    const result = await deleteOracleReading(readingId);
    if (result.ok) router.push("/arcane-tools/0rvcl3/history");
  }

  return (
    <CommandButton variant="secondary" onClick={handleDelete}>
      Delete reading
    </CommandButton>
  );
}
