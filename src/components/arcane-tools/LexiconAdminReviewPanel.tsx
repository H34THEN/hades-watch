"use client";

import { useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { reviewGlitchSubmission } from "@/lib/arcane-tools/gl1tch-lexicon-actions";
import styles from "@/components/arcane-tools/oracle.module.css";

export function LexiconAdminReviewPanel({
  submissionId,
  term,
}: {
  submissionId: string;
  term: string;
}) {
  const [note, setNote] = useState("");
  const [risk, setRisk] = useState("contextual");
  const [status, setStatus] = useState<string | null>(null);

  async function run(action: "approve" | "reject" | "needs_revision") {
    setStatus("Processing…");
    const result = await reviewGlitchSubmission(submissionId, action, note, risk);
    setStatus(result.ok ? `Done: ${action}` : result.error);
  }

  return (
    <div className={`${styles.panel} rounded-sm p-4`}>
      <p className={styles.sectionLabel}>Review: {term}</p>
      <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className={`${styles.textarea} mt-2`} placeholder="Review note" />
      <label className="mt-2 block text-sm">
        Risk if approved
        <select className={`${styles.input} mt-1`} value={risk} onChange={(e) => setRisk(e.target.value)}>
          <option value="low">Low</option>
          <option value="contextual">Contextual</option>
          <option value="sensitive">Sensitive</option>
          <option value="restricted">Restricted</option>
        </select>
      </label>
      <div className={`${styles.stepNav} mt-3`}>
        <CommandButton onClick={() => run("approve")}>Approve</CommandButton>
        <CommandButton variant="secondary" onClick={() => run("needs_revision")}>Needs Revision</CommandButton>
        <CommandButton variant="secondary" onClick={() => run("reject")}>Reject</CommandButton>
      </div>
      {status ? <p className="mt-2 text-sm text-primary">{status}</p> : null}
    </div>
  );
}
