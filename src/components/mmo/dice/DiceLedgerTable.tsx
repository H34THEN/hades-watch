import { formatDice } from "@/lib/mmo/dice/roll";
import type { DiceSessionRow } from "@/lib/mmo/dice/types";
import styles from "@/components/mmo/dice/dice.module.css";

interface DiceLedgerTableProps {
  sessions: DiceSessionRow[];
  emptyMessage?: string;
}

function formatEdictDelta(delta: number): string {
  if (delta > 0) return `+${delta}s`;
  if (delta < 0) return `−${Math.abs(delta)}s`;
  return "0";
}

function formatWhen(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function DiceLedgerTable({
  sessions,
  emptyMessage = "No dice marks yet. Practice first, or sit at the Thread Table when you are ready.",
}: DiceLedgerTableProps) {
  if (sessions.length === 0) {
    return (
      <p className="font-mono text-sm text-muted-foreground">{emptyMessage}</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className={styles.ledgerTable}>
        <thead>
          <tr>
            <th scope="col">When</th>
            <th scope="col">Mode</th>
            <th scope="col">Opponent</th>
            <th scope="col">Stake</th>
            <th scope="col">Rolls</th>
            <th scope="col">Result</th>
            <th scope="col">Edicts</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr key={session.id}>
              <td>{formatWhen(session.createdAt)}</td>
              <td>{session.mode}</td>
              <td>{session.opponent}</td>
              <td>{session.stakeSilver > 0 ? `${session.stakeSilver}s` : "—"}</td>
              <td>
                {formatDice(session.playerRolls)}
                {session.opponentRolls?.length ? (
                  <span className="text-muted-foreground">
                    {" "}
                    vs {formatDice(session.opponentRolls)}
                  </span>
                ) : null}
              </td>
              <td>
                <span className="text-foreground">{session.resultLabel}</span>
                {session.resultSummary ? (
                  <span className="mt-0.5 block text-muted-foreground/80">
                    {session.resultSummary}
                  </span>
                ) : null}
              </td>
              <td>{formatEdictDelta(session.edictDeltaSilver)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
