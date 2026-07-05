import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { LexiconBrowser } from "@/components/arcane-tools/LexiconBrowser";
import { LexiconPageHeader, LexiconSafetyNotice, LexiconShell } from "@/components/arcane-tools/LexiconShell";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getGlitchLexiconStats, listGlitchLexiconTerms } from "@/lib/arcane-tools/gl1tch-lexicon-queries";

export const metadata = {
  title: "GL1TCH LEXICON",
  description: "Algospeak, leetspeak, and online speech drift archive.",
};

export default async function GlitchLexiconHomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sourceContext?: string }>;
}) {
  await requireApprovedAuth();
  const params = await searchParams;
  const [terms, stats] = await Promise.all([
    listGlitchLexiconTerms(
      {
        category: params.category,
        sourceContext: params.sourceContext,
      },
      500,
    ),
    getGlitchLexiconStats(),
  ]);

  return (
    <PageShell variant="dashboard" scanlines>
      <LexiconShell>
        <LexiconPageHeader
          title="GL1TCH LEXICON"
          subtitle="A living archive of algospeak, leetspeak, platform-coded language, and online speech drift."
        />
        <LexiconSafetyNotice compact />

        <div className={`${styles.grid} my-6`}>
          <Stat label="Total signals" value={stats.total} />
          <Stat label="Categories" value={stats.categoryCount} />
          <Stat label="Updated (30d)" value={stats.recentlyUpdated} />
        </div>

        <div className={`${styles.stepNav} mb-6`}>
          <Link href="/arcane-tools/gl1tch-lexicon/categories" className={styles.chip}>Categories</Link>
          <Link href="/arcane-tools/gl1tch-lexicon/timeline" className={styles.chip}>Timeline</Link>
          <Link href="/arcane-tools/gl1tch-lexicon/suggest" className={styles.chip}>Suggest Term</Link>
          <Link href="/arcane-tools/gl1tch-lexicon/my-submissions" className={styles.chip}>My Submissions</Link>
        </div>

        <LexiconBrowser
          terms={terms}
          initialCategory={params.category}
          initialSourceContext={params.sourceContext}
        />
      </LexiconShell>
    </PageShell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <article className={`${styles.panel} rounded-sm p-4`}>
      <p className={styles.sectionLabel}>{label}</p>
      <p className="font-mono text-2xl text-primary">{value}</p>
    </article>
  );
}
