import Link from "next/link";
import { EdictBalance } from "@/components/economy/EdictBalance";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/mmo/dice/dice.module.css";
import type { DiceWalletSummary } from "@/lib/mmo/dice/types";
import { cn } from "@/lib/utils";

interface DiceHubProps {
  wallet: DiceWalletSummary;
}

type ModeCard = {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  href?: string;
  cta: string;
  status: "live" | "coming-soon";
  lockedMessage?: string;
};

const MODE_CARDS: ModeCard[] = [
  {
    slug: "fates",
    eyebrow: "Mode 1",
    title: "The Threefold Throw",
    description: "Roll 3d6 against the Fates. Compare patterns, then totals. Thread Knot on ties.",
    href: "/mmo/dice/fates",
    cta: "Face the Fates",
    status: "live",
  },
  {
    slug: "cerberus",
    eyebrow: "Mode 2",
    title: "Cerberus at the Gate",
    description: "Match each die against a gate head. Pass two of three to win.",
    href: "/mmo/dice/cerberus",
    cta: "Approach the Gate",
    status: "live",
  },
  {
    slug: "daily",
    eyebrow: "Mode 4",
    title: "Daily Thread",
    description: "One seeded challenge per day. Participation reward always — no missed-day shame.",
    href: "/mmo/dice/daily",
    cta: "Daily Thread",
    status: "live",
  },
  {
    slug: "practice",
    eyebrow: "Mode 5",
    title: "Practice Table",
    description: "Learn the bones with no stakes. Odds visible. One-time tutorial badge.",
    href: "/mmo/dice/practice",
    cta: "Practice First",
    status: "live",
  },
  {
    slug: "charon",
    eyebrow: "Mode 3",
    title: "Charon's Crossing",
    description: "Choose safe, standard, or deep river crossings. Transparent odds, no real-money toll.",
    cta: "Pay the Toll",
    status: "coming-soon",
    lockedMessage: "Charon's Red Table is sealed. Relay locked until a future crossing opens.",
  },
  {
    slug: "high-omen",
    eyebrow: "Mode 6",
    title: "High Omen Table",
    description: "Weekly capped challenge with larger fictional rewards and strong safety limits.",
    cta: "Witness the Omen",
    status: "coming-soon",
    lockedMessage: "The High Omen Table sleeps until the next red hour.",
  },
];

export function DiceHub({ wallet }: DiceHubProps) {
  const { limits } = wallet;

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>Dice Against the Fates</h1>
        <p className={styles.subtitle}>
          Roll against the thread. Keep what fate forgets. Fictional Edicts only — the dice are a game
          mechanic, not prophecy.
        </p>
        <div className={styles.walletStrip}>
          <EdictBalance totalSilver={wallet.silverEdicts} />
          <div className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
            <span>Fate Threads {wallet.fateThreads}</span>
            <span className="mx-2 text-border">·</span>
            <span>Gate Tokens {wallet.gateTokens}</span>
          </div>
        </div>
        <div className={styles.limitsRow}>
          <span>Fates plays left: {limits.fatesRemaining}</span>
          <span>Cerberus plays left: {limits.cerberusRemaining}</span>
          <span>Daily Thread: {limits.dailyComplete ? "Recorded" : "Open"}</span>
          {limits.capReached ? <span>Daily cap reached</span> : null}
        </div>
      </header>

      <section className={styles.hubGrid} aria-label="Dice game modes">
        {MODE_CARDS.map((mode) => {
          const isLive = mode.status === "live" && mode.href;

          const cardInner = (
            <>
              <div className={styles.modeCardHeader}>
                <div>
                  <p className={styles.modeEyebrow}>{mode.eyebrow}</p>
                  <h2 className={styles.modeTitle}>{mode.title}</h2>
                </div>
                <span
                  className={cn(
                    styles.statusChip,
                    mode.status === "live" ? styles.statusLive : styles.statusComingSoon,
                  )}
                >
                  {mode.status === "live" ? "Live" : "Coming Soon"}
                </span>
              </div>
              <div className={styles.modeBody}>
                <p>{mode.description}</p>
                {mode.lockedMessage ? (
                  <p className="mt-2 text-xs text-muted-foreground/90">{mode.lockedMessage}</p>
                ) : null}
              </div>
              <div className={styles.modeFooter}>
                {isLive ? (
                  <span className={styles.modeCta}>{mode.cta} →</span>
                ) : (
                  <CommandButton size="sm" disabled>
                    Relay Locked
                  </CommandButton>
                )}
              </div>
            </>
          );

          if (isLive) {
            return (
              <Link
                key={mode.slug}
                href={mode.href!}
                className={cn(styles.modeCard, styles.modeCardLink)}
                aria-label={`${mode.title}: ${mode.cta}`}
              >
                {cardInner}
              </Link>
            );
          }

          return (
            <article
              key={mode.slug}
              className={cn(styles.modeCard, styles.modeCardLocked)}
              aria-label={mode.title}
            >
              {cardInner}
            </article>
          );
        })}
      </section>

      <nav className="mt-8 flex flex-wrap gap-3" aria-label="Dice utilities">
        <Link href="/mmo/dice/ledger">
          <CommandButton size="sm" variant="outline">
            View Ledger
          </CommandButton>
        </Link>
        <Link href="/mmo/dice/rules">
          <CommandButton size="sm" variant="outline">
            View Rules
          </CommandButton>
        </Link>
        <Link href="/mmo/dice/rewards">
          <CommandButton size="sm" variant="outline">
            View Rewards
          </CommandButton>
        </Link>
      </nav>
    </>
  );
}
