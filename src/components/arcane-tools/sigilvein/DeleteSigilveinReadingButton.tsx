"use client";

import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { deleteSigilveinReading } from "@/lib/actions/sigilvein";

export function DeleteSigilveinReadingButton({ readingId }: { readingId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!window.confirm("Burn Fragment? This soft-deletes the private signal from your ledger.")) return;
    const result = await deleteSigilveinReading(readingId);
    if (result.ok) router.push("/arcane-tools/sigilvein/ledger");
  }

  return (
    <CommandButton variant="secondary" onClick={handleDelete}>
      Burn Fragment
    </CommandButton>
  );
}
