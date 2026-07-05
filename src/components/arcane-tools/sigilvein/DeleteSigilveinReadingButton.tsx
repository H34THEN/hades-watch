"use client";

import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { deleteSigilveinReading } from "@/lib/actions/sigilvein";

export function DeleteSigilveinReadingButton({ readingId }: { readingId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!window.confirm("Burn this private signal fragment?")) return;
    const result = await deleteSigilveinReading(readingId);
    if (result.ok) router.push("/arcane-tools/sigilvein/ledger");
  }

  return (
    <CommandButton variant="secondary" onClick={handleDelete}>
      Burn fragment
    </CommandButton>
  );
}
