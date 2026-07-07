import { DailyThreadClient } from "@/components/mmo/dice/DailyThreadClient";
import { getDiceWalletSummary } from "@/lib/actions/dice-games";
import { requireAuth } from "@/lib/auth/session";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "Daily Thread // Dice Against the Fates" };

export default async function DiceDailyPage() {
  const user = await requireAuth();
  const wallet = await getDiceWalletSummary(user.id);
  return (
    <div className={styles.playPage}>
      <header className={styles.header}>
        <h1 className={styles.title}>Daily Thread</h1>
        <p className={styles.subtitle}>One rewarded thread per day. Return tomorrow without shame.</p>
      </header>
      <DailyThreadClient initialWallet={wallet} />
    </div>
  );
}
