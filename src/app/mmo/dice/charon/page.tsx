import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "Charon's Crossing // Coming Soon" };

export default function DiceCharonPage() {
  return (
    <div className={styles.playPage}>
      <TerminalPanel title="relay.locked">
        <h1 className={styles.title}>Charon&apos;s Crossing</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          River crossing modes wake in a future pass. Fictional River Obols may apply — never real money.
        </p>
        <Link href="/mmo/dice" className="mt-6 inline-block">
          <CommandButton variant="outline">Return to Thread Table</CommandButton>
        </Link>
      </TerminalPanel>
    </div>
  );
}
