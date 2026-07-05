import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { LexiconPageHeader, LexiconSafetyNotice, LexiconShell } from "@/components/arcane-tools/LexiconShell";
import { LexiconTermCard } from "@/components/arcane-tools/LexiconTermCard";
import styles from "@/components/arcane-tools/oracle.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  categoryLabel,
  RISK_LEVEL_LABELS,
  parseJsonArray,
} from "@/lib/arcane-tools/gl1tch-lexicon-types";
import {
  getGlitchLexiconTermBySlug,
  getRelatedGlitchTerms,
} from "@/lib/arcane-tools/gl1tch-lexicon-queries";

export const metadata = { title: "GL1TCH LEXICON Term" };

export default async function GlitchLexiconTermPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireApprovedAuth();
  const { slug } = await params;
  const term = await getGlitchLexiconTermBySlug(slug);
  if (!term || term.riskLevel === "blocked") notFound();

  const related = await getRelatedGlitchTerms(term);
  const platforms = parseJsonArray(term.platformContext);
  const tags = parseJsonArray(term.tags);
  const isCyberpunkRef =
    term.category.startsWith("cyberpunk") ||
    tags.some((t) => t.startsWith("cyberpunk")) ||
    platforms.some((p) => p.startsWith("cyberpunk"));

  return (
    <PageShell variant="dashboard" scanlines>
      <LexiconShell backHref="/arcane-tools/gl1tch-lexicon" backLabel="Lexicon">
        <LexiconPageHeader title={term.displayTerm ?? term.term} subtitle={categoryLabel(term.category)} />

        <div className={`${styles.panel} rounded-sm`}>
          <dl className="grid gap-4 text-sm">
            <Section label="Signal Meaning" body={term.shortDefinition} />
            {term.longDefinition ? <Section label="Archive Note" body={term.longDefinition} /> : null}
            <div>
              <dt className={styles.sectionLabel}>Risk</dt>
              <dd>{RISK_LEVEL_LABELS[term.riskLevel] ?? term.riskLevel}</dd>
            </div>
            {parseJsonArray(term.variants).length ? (
              <div>
                <dt className={styles.sectionLabel}>Known Variants</dt>
                <dd>{parseJsonArray(term.variants).join(", ")}</dd>
              </div>
            ) : null}
            {parseJsonArray(term.tags).length ? (
              <div>
                <dt className={styles.sectionLabel}>Tags</dt>
                <dd>{parseJsonArray(term.tags).join(", ")}</dd>
              </div>
            ) : null}
            {parseJsonArray(term.examples).length ? (
              <div>
                <dt className={styles.sectionLabel}>Context Notes</dt>
                <dd>{parseJsonArray(term.examples).join(" · ")}</dd>
              </div>
            ) : null}
            {parseJsonArray(term.platformContext).length ? (
              <div>
                <dt className={styles.sectionLabel}>Platform Weather</dt>
                <dd>{parseJsonArray(term.platformContext).join(" · ")}</dd>
              </div>
            ) : null}
            {term.usageNote ? <Section label="Usage Note" body={term.usageNote} /> : null}
            {term.safetyNote ? <Section label="Safety Note" body={term.safetyNote} /> : null}
            {platforms.length || tags.length ? (
              <div>
                <dt className={styles.sectionLabel}>Reference Context</dt>
                <dd className="mt-1 flex flex-wrap gap-2">
                  {platforms.map((p) => (
                    <span key={p} className={styles.previewChip}>{p}</span>
                  ))}
                  {tags.filter((t) => t.includes("cyberpunk") || t.includes("reference")).map((t) => (
                    <span key={t} className={styles.previewChip}>{t}</span>
                  ))}
                </dd>
              </div>
            ) : null}
            {isCyberpunkRef ? (
              <div>
                <dt className={styles.sectionLabel}>Canon Status</dt>
                <dd className="text-sm text-muted-foreground">
                  Not Hades Watch canon — reference glossary entry for cyberpunk media literacy only.
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        {term.changes.length ? (
          <section className="mt-6">
            <h2 className={styles.sectionLabel}>Mutation Timeline</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {term.changes.map((c) => (
                <li key={c.id} className={styles.historyRow}>
                  <time className="text-xs text-muted-foreground">{new Date(c.observedAt).toLocaleDateString()}</time>
                  <p className="mt-1">{c.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {related.length ? (
          <section className="mt-6">
            <h2 className={styles.sectionLabel}>Related Signals</h2>
            <div className={`${styles.deckGrid} mt-3`}>
              {related.map((r) => (
                <LexiconTermCard key={r.id} term={r} />
              ))}
            </div>
          </section>
        ) : null}

        <LexiconSafetyNotice compact />

        <div className={`${styles.stepNav} mt-6`}>
          <Link href="/arcane-tools/gl1tch-lexicon"><CommandButton variant="secondary">← Lexicon</CommandButton></Link>
          <Link href="/arcane-tools/gl1tch-lexicon/suggest"><CommandButton>Suggest Update</CommandButton></Link>
        </div>
      </LexiconShell>
    </PageShell>
  );
}

function Section({ label, body }: { label: string; body: string }) {
  return (
    <div>
      <dt className={styles.sectionLabel}>{label}</dt>
      <dd className="mt-1">{body}</dd>
    </div>
  );
}
