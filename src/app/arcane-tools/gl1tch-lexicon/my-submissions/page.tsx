import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { LexiconPageHeader, LexiconShell } from "@/components/arcane-tools/LexiconShell";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listUserGlitchSubmissions } from "@/lib/arcane-tools/gl1tch-lexicon-queries";

export const metadata = { title: "My Submissions · GL1TCH LEXICON" };

export default async function GlitchLexiconMySubmissionsPage() {
  const user = await requireApprovedAuth();
  const submissions = await listUserGlitchSubmissions(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <LexiconShell>
        <LexiconPageHeader title="My Submissions" subtitle="Your pending and reviewed term suggestions." />
        {submissions.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No submissions yet.{" "}
            <Link href="/arcane-tools/gl1tch-lexicon/suggest" className="text-primary hover:underline">
              Suggest a signal
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {submissions.map((s) => (
              <li key={s.id} className={styles.historyRow}>
                <p className="font-mono text-sm">{s.submittedTerm}</p>
                <p className="mt-1 text-xs text-primary uppercase">{s.status}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.suggestedMeaning}</p>
                {s.reviewNote ? <p className="mt-2 text-xs italic">Review: {s.reviewNote}</p> : null}
                <time className="mt-1 block text-[10px] text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</time>
              </li>
            ))}
          </ul>
        )}
      </LexiconShell>
    </PageShell>
  );
}
