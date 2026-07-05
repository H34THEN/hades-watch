import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listOracleReadingsForUser } from "@/lib/arcane-tools/0rvcl3-queries";
import { countOrientations, normalizeReadingCards } from "@/lib/arcane-tools/0rvcl3-reading";
import type { DrawnOracleCard } from "@/lib/arcane-tools/0rvcl3-types";

export const metadata = { title: "0RVCL3 History" };

export default async function Orvcl3HistoryPage() {
  const user = await requireApprovedAuth();
  const readings = await listOracleReadingsForUser(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell>
        <OraclePageHeader
          title="Saved Readings"
          subtitle="Private history — only you can view these records."
        />
        <p className="mb-4 text-sm text-muted-foreground">Saved readings are private to you.</p>

        {readings.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No saved readings yet.{" "}
            <Link href="/arcane-tools/0rvcl3/read" className="text-primary hover:underline">
              Start a reading
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {readings.map((r) => {
              const cards = normalizeReadingCards(r.cards as DrawnOracleCard[]);
              const { upright, reversed } = countOrientations(cards);
              return (
                <li key={r.id}>
                  <Link href={`/arcane-tools/0rvcl3/read/${r.id}`} className={styles.cardLink}>
                    <article className={styles.historyRow}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className={styles.sectionLabel}>{r.spreadTitle}</p>
                        <span className="font-mono text-xs text-muted-foreground">
                          {cards.length} cards · {reversed} reversed / {upright} upright
                        </span>
                      </div>
                      <p className="mt-1 text-sm">{new Date(r.createdAt).toLocaleString()}</p>
                      <p className="mt-1 text-xs text-muted-foreground capitalize">
                        Render: {r.renderMode}
                      </p>
                      {r.question ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.question}</p>
                      ) : null}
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
