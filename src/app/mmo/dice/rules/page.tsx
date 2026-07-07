import { DiceRulesPanel } from "@/components/mmo/dice/DiceRulesPanel";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "Dice Rules // Dice Against the Fates" };

export default function DiceRulesPage() {
  return (
    <div className={styles.playPage}>
      <header className={styles.header}>
        <h1 className={styles.title}>Rules &amp; Safety</h1>
        <p className={styles.subtitle}>Transparent odds. Fictional Edicts only. No cash-out.</p>
      </header>
      <DiceRulesPanel />
    </div>
  );
}
