"use client";

import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { withdrawNamingProposalAction } from "@/lib/actions/xenobiology-naming";

export function WithdrawNamingProposalButton({ proposalId }: { proposalId: string }) {
  const router = useRouter();

  async function handleWithdraw() {
    if (!window.confirm("Withdraw this pending naming proposal?")) return;
    const result = await withdrawNamingProposalAction(proposalId);
    if (result.ok) router.refresh();
  }

  return (
    <CommandButton type="button" variant="outline" onClick={handleWithdraw}>
      Withdraw Pending Proposal
    </CommandButton>
  );
}
