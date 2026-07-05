import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { LexiconPageHeader, LexiconShell } from "@/components/arcane-tools/LexiconShell";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { GLITCH_LEXICON_CATEGORIES } from "@/lib/arcane-tools/gl1tch-lexicon-types";
import { getGlitchLexiconStats } from "@/lib/arcane-tools/gl1tch-lexicon-queries";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "GL1TCH LEXICON Categories" };

export default async function GlitchLexiconCategoriesPage() {
  await requireApprovedAuth();
  const grouped = await prisma.glitchLexiconTerm.groupBy({
    by: ["category"],
    where: { status: "active" },
    _count: true,
  });
  const stats = await getGlitchLexiconStats();

  return (
    <PageShell variant="dashboard" scanlines>
      <LexiconShell>
        <LexiconPageHeader title="Categories" subtitle="Lexical survival patterns grouped by signal type." />
        <p className="mb-6 text-sm text-muted-foreground">{stats.total} active signals across {stats.categoryCount} categories.</p>
        <div className="grid gap-3">
          {GLITCH_LEXICON_CATEGORIES.map((cat) => {
            const count = grouped.find((g) => g.category === cat.slug)?._count ?? 0;
            return (
              <Link key={cat.slug} href={`/arcane-tools/gl1tch-lexicon?category=${cat.slug}`} className={styles.cardLink}>
                <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
                  <h2 className={styles.actionTitle}>{cat.label}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{cat.description}</p>
                  <p className="mt-2 text-xs text-primary">{count} signals</p>
                </article>
              </Link>
            );
          })}
        </div>
      </LexiconShell>
    </PageShell>
  );
}
