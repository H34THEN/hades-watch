import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { LexiconPageHeader, LexiconSafetyNotice, LexiconShell } from "@/components/arcane-tools/LexiconShell";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listGlitchLexiconChanges } from "@/lib/arcane-tools/gl1tch-lexicon-queries";
import { categoryLabel } from "@/lib/arcane-tools/gl1tch-lexicon-types";

export const metadata = { title: "GL1TCH LEXICON Timeline" };

export default async function GlitchLexiconTimelinePage() {
  await requireApprovedAuth();
  const changes = await listGlitchLexiconChanges(100);

  const byMonth = new Map<string, typeof changes>();
  for (const c of changes) {
    const key = c.observedAt.toISOString().slice(0, 7);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key)!.push(c);
  }

  return (
    <PageShell variant="dashboard" scanlines>
      <LexiconShell>
        <LexiconPageHeader
          title="Mutation Timeline"
          subtitle="Language changes when platforms, communities, and pressure systems change."
        />
        <LexiconSafetyNotice compact />
        <p className="my-4 text-sm text-muted-foreground">
          This timeline records shifts. It does not guarantee how any platform currently moderates speech.
        </p>

        {[...byMonth.entries()].map(([month, items]) => (
          <section key={month} className="mb-8">
            <h2 className={styles.sectionLabel}>{month}</h2>
            <ul className="mt-3 space-y-2">
              {items.map((c) => (
                <li key={c.id} className={styles.historyRow}>
                  <Link href={`/arcane-tools/gl1tch-lexicon/terms/${c.term.slug}`} className="text-primary hover:underline">
                    {c.term.term}
                  </Link>
                  <span className="mx-2 text-muted-foreground">·</span>
                  <span className="text-sm">{c.summary}</span>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {c.changeType.replace(/_/g, " ")} · {categoryLabel(c.term.category)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </LexiconShell>
    </PageShell>
  );
}
