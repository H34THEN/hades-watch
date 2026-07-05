import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { SigilveinRuneDetailPreview } from "@/components/arcane-tools/sigilvein/SigilveinRuneDetailPreview";
import { SigilveinRuneAssetStatus } from "@/components/arcane-tools/sigilvein/SigilveinRuneAssetStatus";
import { SigilveinSafetyNotice } from "@/components/arcane-tools/sigilvein/SigilveinSafetyNotice";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { SIGILVEIN_RUNE_BY_SLUG, SIGILVEIN_AETTS } from "@/lib/arcane-tools/sigilvein/runes";

export async function generateStaticParams() {
  return Object.keys(SIGILVEIN_RUNE_BY_SLUG).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rune = SIGILVEIN_RUNE_BY_SLUG[slug];
  if (!rune) return { title: "Rune not found" };
  return { title: `${rune.runeName} — SIGILVEIN` };
}

export default async function SigilveinRuneDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireApprovedAuth();
  const { slug } = await params;
  const rune = SIGILVEIN_RUNE_BY_SLUG[slug];
  if (!rune) notFound();

  const aettLabel = SIGILVEIN_AETTS.find((a) => a.slug === rune.aett)?.label ?? rune.aett;

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/sigilvein/runes" backLabel="Glyph Index">
        <OraclePageHeader title={rune.runeName} subtitle={rune.hadesWatchTitle} />

        <div className="flex flex-wrap gap-6 items-start">
          <SigilveinRuneDetailPreview rune={rune} />
          <div className="flex-1 min-w-[240px] space-y-3 text-sm">
            <p>
              <span className={styles.sectionLabel}>Unicode</span> {rune.unicodeGlyph}
            </p>
            <p>
              <span className={styles.sectionLabel}>Transliteration</span> {rune.transliteration}
            </p>
            <p>
              <span className={styles.sectionLabel}>Literal association</span> {rune.literalMeaning}
            </p>
            <p>
              <span className={styles.sectionLabel}>Aett</span> {aettLabel}
            </p>
            <div className={styles.keywordRow}>
              {rune.coreKeywords.map((k) => (
                <span key={k} className={styles.keyword}>
                  {k}
                </span>
              ))}
            </div>
          </div>
        </div>

        <section className={`${styles.panel} mt-6 rounded-sm space-y-4`}>
          <div>
            <p className={styles.sectionLabel}>Clear Signal</p>
            <p className="mt-2 text-sm">{rune.uprightMeaning}</p>
          </div>
          <div>
            <p className={styles.sectionLabel}>Shadow Signal</p>
            <p className="mt-2 text-sm">{rune.shadowMeaning}</p>
          </div>
          <div>
            <p className={styles.sectionLabel}>Hades Watch Signal</p>
            <p className="mt-2 text-sm">{rune.hadesWatchSignal}</p>
          </div>
          <div>
            <p className={styles.sectionLabel}>Vein Question</p>
            <p className="mt-2 text-sm italic">{rune.reflectionPrompt}</p>
          </div>
          {rune.culturalNote ? (
            <div>
              <p className={styles.sectionLabel}>Cultural / safety note</p>
              <p className="mt-2 text-sm text-muted-foreground">{rune.culturalNote}</p>
            </div>
          ) : null}
        </section>

        <SigilveinRuneAssetStatus slug={rune.slug} />

        <SigilveinSafetyNotice compact />

        <p className="mt-6">
          <Link
            href={`/arcane-tools/sigilvein/read?spread=single-glyph`}
            className="text-primary hover:underline font-mono text-sm uppercase tracking-widest"
          >
            Start reading with this rune (manual cast)
          </Link>
        </p>
      </OracleShell>
    </PageShell>
  );
}
