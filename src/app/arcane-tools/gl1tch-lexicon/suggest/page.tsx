import { PageShell } from "@/components/layout/PageShell";
import { LexiconPageHeader, LexiconSafetyNotice, LexiconShell } from "@/components/arcane-tools/LexiconShell";
import { LexiconSuggestForm } from "@/components/arcane-tools/LexiconSuggestForm";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = { title: "Suggest Term · GL1TCH LEXICON" };

export default async function GlitchLexiconSuggestPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <LexiconShell>
        <LexiconPageHeader title="Suggest a Signal" subtitle="Submit a signal for Archivist review." />
        <LexiconSafetyNotice compact />
        <div className={`${styles.panel} mt-6 rounded-sm`}>
          <LexiconSuggestForm />
        </div>
      </LexiconShell>
    </PageShell>
  );
}
