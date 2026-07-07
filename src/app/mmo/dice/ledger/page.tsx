import Link from "next/link";
import { DiceLedgerTable } from "@/components/mmo/dice/DiceLedgerTable";
import { CommandButton } from "@/components/terminal/CommandButton";
import { getDiceLedger } from "@/lib/actions/dice-games";
import { requireAuth } from "@/lib/auth/session";
import type { DiceSessionRow } from "@/lib/mmo/dice/types";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "Dice Ledger // Private" };

export default async function DiceLedgerPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const user = await requireAuth();
  const params = await searchParams;
  const mode = params.mode ?? "all";
  const rows = await getDiceLedger(user.id, mode === "all" ? undefined : mode);

  const sessions: DiceSessionRow[] = rows.map((r) => ({
    id: r.id,
    mode: r.mode,
    opponent: r.opponent,
    stakeSilver: r.stakeSilver,
    playerRolls: r.playerRollsJson as number[],
    opponentRolls: (r.opponentRollsJson as number[] | null) ?? undefined,
    result: r.result,
    resultLabel: r.resultLabel,
    resultSummary: r.resultSummary,
    edictDeltaSilver: r.edictDeltaSilver,
    createdAt: r.createdAt,
  }));

  return (
    <div className={styles.playPage}>
      <header className={styles.header}>
        <h1 className={styles.title}>Close the Ledger</h1>
        <p className={styles.subtitle}>Private dice history. No public loss shaming.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {["all", "fates", "cerberus", "daily", "practice"].map((m) => (
            <Link key={m} href={m === "all" ? "/mmo/dice/ledger" : `/mmo/dice/ledger?mode=${m}`}>
              <CommandButton size="sm" variant={mode === m ? "default" : "outline"}>
                {m}
              </CommandButton>
            </Link>
          ))}
        </div>
      </header>
      <DiceLedgerTable sessions={sessions} />
    </div>
  );
}
