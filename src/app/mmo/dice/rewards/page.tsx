import Link from "next/link";
import { EdictBalance } from "@/components/economy/EdictBalance";
import { CommandButton } from "@/components/terminal/CommandButton";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { getDiceWalletSummary } from "@/lib/actions/dice-games";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import styles from "@/components/mmo/dice/dice.module.css";

export const metadata = { title: "Dice Rewards // Thread Table" };

export default async function DiceRewardsPage() {
  const user = await requireAuth();
  const wallet = await getDiceWalletSummary(user.id);

  const [badges, loot] = await Promise.all([
    prisma.userBadge.findMany({
      where: { userId: user.id, badge: { slug: { startsWith: "dice-" } } },
      include: { badge: true },
      orderBy: { awardedAt: "desc" },
    }),
    prisma.mmoLootGrant.findMany({
      where: {
        userId: user.id,
        loot: { slug: { in: [
          "threadbare-coin","gate-scratched-dice","red-thread-knot","wet-obol",
          "bowl-of-underworld-kibble","atropos-unused-shear","lantern-on-the-water",
          "three-headed-coin","omen-glass-shard","bone-dice-no-prediction",
        ] } },
      },
      include: { loot: true },
    }),
  ]);

  return (
    <div className={styles.playPage}>
      <header className={styles.header}>
        <h1 className={styles.title}>Thread Table Rewards</h1>
        <p className={styles.subtitle}>Fictional items, badges, and Edicts — no cash value.</p>
        <EdictBalance totalSilver={wallet.silverEdicts} className="mt-4" />
      </header>

      <TerminalPanel title="dice.badges" className="mb-6">
        {badges.length ? (
          <ul className="space-y-2 text-sm">
            {badges.map((b) => (
              <li key={b.id}>
                <span className="font-mono text-primary">{b.badge.name}</span>
                {b.badge.description ? <span className="text-muted-foreground"> — {b.badge.description}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No dice badges yet. Practice first or face the Fates.</p>
        )}
        <Link href="/profile/badges" className="mt-4 inline-block">
          <CommandButton size="sm" variant="outline">Open Badge Case</CommandButton>
        </Link>
      </TerminalPanel>

      <TerminalPanel title="dice.items">
        {loot.length ? (
          <ul className="space-y-2 text-sm">
            {loot.map((g) => (
              <li key={g.id}>
                <span className="font-mono text-primary">{g.loot.name}</span>
                {g.loot.flavorText ? <p className="text-xs text-muted-foreground">{g.loot.flavorText}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No dice trinkets yet. Wins and special results may grant lore items.</p>
        )}
      </TerminalPanel>
    </div>
  );
}
