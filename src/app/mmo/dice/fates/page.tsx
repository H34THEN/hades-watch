import { FatesPlayClient } from "@/components/mmo/dice/FatesPlayClient";
import { getDiceWalletSummary } from "@/lib/actions/dice-games";
import { requireAuth } from "@/lib/auth/session";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "The Threefold Throw // Dice Against the Fates" };

export default async function DiceFatesPage() {
  const user = await requireAuth();
  const wallet = await getDiceWalletSummary(user.id);
  return (
    <div className={styles.playPage}>
      <header className={styles.header}>
        <p className={styles.modeEyebrow}>Opponent</p>
        <h1 className={styles.title}>The Fates</h1>
        <p className={styles.subtitle}>Clotho spins. Lachesis measures. Atropos waits. Roll 3d6 against their 3d6.</p>
      </header>
      <FatesPlayClient initialWallet={wallet} />
    </div>
  );
}
