"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/arcane-tools/oracle.module.css";
import { submitGlitchLexiconTerm } from "@/lib/arcane-tools/gl1tch-lexicon-actions";
import { GLITCH_LEXICON_CATEGORIES } from "@/lib/arcane-tools/gl1tch-lexicon-types";
import { cn } from "@/lib/utils";

export function LexiconSuggestForm() {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    submittedTerm: "",
    suggestedMeaning: "",
    category: "",
    variants: "",
    contextNote: "",
    whyItMatters: "",
    safetyConcern: "",
    consentToReview: false,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const result = await submitGlitchLexiconTerm({
      submittedTerm: form.submittedTerm,
      suggestedMeaning: form.suggestedMeaning,
      category: form.category || undefined,
      variants: form.variants
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      contextNote: form.contextNote,
      whyItMatters: form.whyItMatters,
      safetyConcern: form.safetyConcern,
      consentToReview: form.consentToReview,
    });
    setSaving(false);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    router.push("/arcane-tools/gl1tch-lexicon/my-submissions");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status ? <p className="text-sm text-primary">{status}</p> : null}
      <p className="text-sm text-muted-foreground">
        Submit a signal for Archivist review. Do not submit private information, harassment, slurs
        targeting protected groups, or instructions for bypassing moderation.
      </p>

      <label className="block text-sm">
        Term *
        <input required className={cn(styles.input, "mt-1")} value={form.submittedTerm} onChange={(e) => setForm({ ...form, submittedTerm: e.target.value })} />
      </label>

      <label className="block text-sm">
        Possible meaning *
        <textarea required rows={4} className={cn(styles.textarea, "mt-1")} value={form.suggestedMeaning} onChange={(e) => setForm({ ...form, suggestedMeaning: e.target.value })} />
      </label>

      <label className="block text-sm">
        Category
        <select className={cn(styles.input, "mt-1")} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="">Select category (optional)</option>
          {GLITCH_LEXICON_CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>{c.label}</option>
          ))}
        </select>
      </label>

      <label className="block text-sm">
        Variants (comma-separated)
        <input className={cn(styles.input, "mt-1")} value={form.variants} onChange={(e) => setForm({ ...form, variants: e.target.value })} />
      </label>

      <label className="block text-sm">
        Where you have seen it
        <textarea rows={2} className={cn(styles.textarea, "mt-1")} value={form.contextNote} onChange={(e) => setForm({ ...form, contextNote: e.target.value })} />
      </label>

      <label className="block text-sm">
        Why it matters
        <textarea rows={2} className={cn(styles.textarea, "mt-1")} value={form.whyItMatters} onChange={(e) => setForm({ ...form, whyItMatters: e.target.value })} />
      </label>

      <label className="block text-sm">
        Safety concern (optional)
        <textarea rows={2} className={cn(styles.textarea, "mt-1")} value={form.safetyConcern} onChange={(e) => setForm({ ...form, safetyConcern: e.target.value })} />
      </label>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" required checked={form.consentToReview} onChange={(e) => setForm({ ...form, consentToReview: e.target.checked })} />
        I consent to Archivist review. I understand submissions are not auto-published.
      </label>

      <CommandButton type="submit" disabled={saving}>{saving ? "Submitting…" : "Submit for Review"}</CommandButton>
    </form>
  );
}
