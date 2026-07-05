import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { countOrientations, normalizeCastRunes } from "@/lib/arcane-tools/sigilvein/casting";
import { listSigilveinReadingsForUser } from "@/lib/arcane-tools/sigilvein/queries";
import type { SigilveinCastRune } from "@/lib/arcane-tools/sigilvein/types";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";

export const metadata = { title: "SIGILVEIN — Signal Ledger" };

export default async function SigilveinLedgerPage() {
  const user = await requireApprovedAuth();
  const readings = await listSigilveinReadingsForUser(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein" backLabel="SIGILVEIN">
        <OraclePageHeader
          title="Signal Ledger"
          subtitle="Private saved casts — only you can view these records."
        />
        <p className="mb-4 text-sm text-muted-foreground">Saved readings are private to you.</p>

        {readings.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No saved signals yet.{" "}
            <Link href="/arcane-tools/sigilvein/read" className="text-primary hover:underline">
              Open the vein
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {readings.map((r) => {
              const castRunes = normalizeCastRunes(r.castRunes as SigilveinCastRune[]);
              const { upright, shadow } = countOrientations(castRunes);
              return (
                <li key={r.id}>
                  <Link href={`/arcane-tools/sigilvein/reading/${r.id}`} className={styles.cardLink}>
                    <article className={styles.historyRow}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className={styles.sectionLabel}>{r.spreadTitle}</p>
                        <span className="font-mono text-xs text-muted-foreground">
                          Private · {castRunes.length} glyph{castRunes.length === 1 ? "" : "s"} · {shadow}{" "}
                          shadow / {upright} clear
                        </span>
                      </div>
                      <p className="mt-1 text-sm">{new Date(r.createdAt).toLocaleString()}</p>
                      <p className="mt-1 text-xs text-muted-foreground capitalize">
                        {r.castMode.replace("_", " ")} · {r.shadowMode}
                      </p>
                      {r.question ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.question}</p>
                      ) : null}
                      {r.journalNotes ? (
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.journalNotes}</p>
                      ) : null}
                      <div className="mt-2 flex flex-wrap gap-1">
                        {castRunes.slice(0, 9).map((cast) => {
                          const rune = SIGILVEIN_RUNE_BY_SLUG[cast.runeSlug];
                          if (!rune) return null;
                          return (
                            <SigilveinRuneIcon
                              key={`${r.id}-${cast.positionId}`}
                              runeSlug={cast.runeSlug}
                              glyph={rune.unicodeGlyph}
                              runeName={rune.runeName}
                              variant="chip"
                              orientation={cast.orientation}
                            />
                          );
                        })}
                      </div>
                    </article>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </OracleShell>
    </PageShell>
  );
}
