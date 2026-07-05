"use client";

import Link from "next/link";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import styles from "@/components/arcane-tools/oracle.module.css";
import { buildDailyGlyphReading } from "@/lib/arcane-tools/sigilvein/daily";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { localDateKey } from "@/lib/arcane-tools/sigilvein/reading";

export function SigilveinDailyPreviewCard({
  userId,
  spreadSlug = "single-glyph",
}: {
  userId: string;
  spreadSlug?: "single-glyph" | "underworld-thread";
}) {
  const reading = buildDailyGlyphReading({
    userKey: userId,
    spreadSlug,
    localDate: localDateKey(),
  });
  const cast = reading.castRunes[0];
  const rune = cast ? SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug] : null;

  return (
    <Link href="/arcane-tools/sigilvein/daily" className={styles.cardLink}>
      <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
        <p className={styles.actionLabel}>Reflective Tool · Not Prophecy</p>
        <h2 className={styles.actionTitle}>SIGILVEIN</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Today&apos;s glyph can hold one question without becoming a command.
        </p>
        {rune && cast ? (
          <div className="mt-4 flex items-center gap-3">
            <SigilveinRuneIcon
              runeSlug={rune.slug}
              glyph={rune.unicodeGlyph}
              runeName={rune.runeName}
              variant="chip"
              orientation={cast.orientation}
            />
            <div className="text-sm">
              <p className="font-medium">{rune.runeName}</p>
              <p className="text-xs text-muted-foreground line-clamp-1">{rune.hadesWatchTitle}</p>
            </div>
          </div>
        ) : null}
        <p className="mt-4 font-mono text-xs tracking-widest text-primary uppercase">Pull Daily Glyph</p>
      </article>
    </Link>
  );
}
