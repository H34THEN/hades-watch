import { CerberusPlayClient } from "@/components/mmo/dice/CerberusPlayClient";
import { getDiceWalletSummary } from "@/lib/actions/dice-games";
import { requireAuth } from "@/lib/auth/session";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "Cerberus at the Gate // Dice Against the Fates" };

export default async function DiceCerberusPage() {
  const user = await requireAuth();
  const wallet = await getDiceWalletSummary(user.id);
  return (
    <div className={styles.playPage}>
      <header className={styles.header}>
        <p className={styles.modeEyebrow}>Opponent</p>
        <h1 className={styles.title}>Cerberus at the Gate</h1>
        <p className={styles.subtitle}>
          Ash Head · Bone Head · Starved Head. Pass two of three gates to win fictional Edicts.
        </p>
      </header>
      <CerberusPlayClient initialWallet={wallet} />
    </div>
  );
}
