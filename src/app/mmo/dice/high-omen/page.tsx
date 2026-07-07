import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "High Omen Table // Coming Soon" };

export default function DiceHighOmenPage() {
  return (
    <div className={styles.playPage}>
      <TerminalPanel title="relay.locked">
        <h1 className={styles.title}>High Omen Table</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Weekly capped high-stakes fictional play arrives later. Strong safety limits will apply.
        </p>
        <Link href="/mmo/dice" className="mt-6 inline-block">
          <CommandButton variant="outline">Return to Thread Table</CommandButton>
        </Link>
      </TerminalPanel>
    </div>
  );
}
