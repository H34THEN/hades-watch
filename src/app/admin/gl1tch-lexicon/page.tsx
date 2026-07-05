import { AdminShell } from "@/components/layout/AdminShell";
import { AccessDenied } from "@/components/layout/AccessDenied";
import { LexiconAdminReviewPanel } from "@/components/arcane-tools/LexiconAdminReviewPanel";
import styles from "@/components/arcane-tools/oracle.module.css";
import { isAdmin } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";
import { listPendingGlitchSubmissions } from "@/lib/arcane-tools/gl1tch-lexicon-queries";

export const metadata = { title: "GL1TCH LEXICON Review" };

export default async function AdminGlitchLexiconPage() {
  const user = await getSessionUser();
  if (!user) return <AccessDenied title="Authentication Required" message="Admin access required." />;
  if (!isAdmin(user.roles)) {
    return <AccessDenied title="Clearance Insufficient" message="Owner or Admin clearance required." requiredRole="Owner / Admin" />;
  }

  const pending = await listPendingGlitchSubmissions();

  return (
    <AdminShell>
      <h1 className="font-mono text-2xl tracking-widest uppercase">GL1TCH LEXICON // Review</h1>
      <p className="mt-2 text-sm text-muted-foreground">Pending term submissions. No auto-publish.</p>
      <div className="mt-6 space-y-4">
        {pending.length === 0 ? (
          <p className="text-sm text-muted-foreground">No pending submissions.</p>
        ) : (
          pending.map((s) => (
            <div key={s.id}>
              <div className={`${styles.panel} mb-2 rounded-sm p-3 text-sm`}>
                <p><strong>{s.submittedTerm}</strong></p>
                <p className="mt-1 text-muted-foreground">{s.suggestedMeaning}</p>
                {s.contextNote ? <p className="mt-1 text-xs">Context: {s.contextNote}</p> : null}
                {s.safetyConcern ? <p className="mt-1 text-xs text-primary">Safety: {s.safetyConcern}</p> : null}
              </div>
              <LexiconAdminReviewPanel submissionId={s.id} term={s.submittedTerm} />
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
