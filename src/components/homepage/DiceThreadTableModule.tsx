import Link from "next/link";
import { EdictBalance } from "@/components/economy/EdictBalance";
import { DashboardCard } from "@/components/cards/DashboardCard";
import { CommandButton } from "@/components/terminal/CommandButton";
import type { DiceWalletSummary } from "@/lib/mmo/dice/types";

interface DiceThreadTableModuleProps {
  wallet: DiceWalletSummary;
}

export function DiceThreadTableModule({ wallet }: DiceThreadTableModuleProps) {
  const { limits } = wallet;

  return (
    <DashboardCard
      title="Today at the Thread Table"
      description="Dice Against the Fates"
      className="col-span-full lg:col-span-2"
    >
      <p className="mb-4 text-sm text-muted-foreground">
        A daily thread is waiting beneath the Archive. Roll once, mark the ledger, and take what fate
        forgets. Fictional Edicts only — no cash value.
      </p>
      <EdictBalance totalSilver={wallet.silverEdicts} compact />
      <dl className="mt-4 grid gap-2 font-mono text-xs tracking-wider uppercase sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Daily Thread</dt>
          <dd className="text-foreground">{limits.dailyComplete ? "Recorded" : "Open"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Fates plays</dt>
          <dd className="text-foreground">{limits.fatesRemaining} left</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Cerberus plays</dt>
          <dd className="text-foreground">{limits.cerberusRemaining} left</dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/mmo/dice">
          <CommandButton size="sm">Open Dice Against the Fates</CommandButton>
        </Link>
        {!limits.dailyComplete ? (
          <Link href="/mmo/dice/daily">
            <CommandButton size="sm" variant="outline">
              Open Daily Thread
            </CommandButton>
          </Link>
        ) : null}
      </div>
    </DashboardCard>
  );
}
