import { PracticeTableClient } from "@/components/mmo/dice/PracticeTableClient";
import { requireAuth } from "@/lib/auth/session";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "Practice Table // Dice Against the Fates" };

export default async function DicePracticePage() {
  await requireAuth();
  return (
    <div className={styles.playPage}>
      <header className={styles.header}>
        <h1 className={styles.title}>Practice Table</h1>
        <p className={styles.subtitle}>No stakes. Learn the bones. Optional one-time Learned the Bones badge.</p>
      </header>
      <PracticeTableClient />
    </div>
  );
}
