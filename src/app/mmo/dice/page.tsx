import { DiceHub } from "@/components/mmo/dice/DiceHub";
import { getDiceWalletSummary } from "@/lib/actions/dice-games";
import { requireAuth } from "@/lib/auth/session";

export default async function DiceHubPage() {
  const user = await requireAuth();
  const wallet = await getDiceWalletSummary(user.id);
  return <DiceHub wallet={wallet} />;
}
