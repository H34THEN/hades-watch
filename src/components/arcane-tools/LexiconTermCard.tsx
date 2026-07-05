"use client";

import Link from "next/link";
import type { GlitchLexiconTerm } from "@/generated/prisma/client";
import styles from "@/components/arcane-tools/oracle.module.css";
import { RISK_LEVEL_LABELS, categoryLabel } from "@/lib/arcane-tools/gl1tch-lexicon-types";
import { cn } from "@/lib/utils";

export function LexiconTermCard({ term }: { term: GlitchLexiconTerm }) {
  return (
    <Link href={`/arcane-tools/gl1tch-lexicon/terms/${term.slug}`} className={styles.cardLink}>
      <article className={cn(styles.panel, styles.actionCard, "rounded-sm min-h-[8rem]")}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className={styles.sectionLabel}>Signal</p>
          <span className={styles.previewChip}>{RISK_LEVEL_LABELS[term.riskLevel] ?? term.riskLevel}</span>
        </div>
        <h3 className="mt-2 font-mono text-base tracking-wide">{term.displayTerm ?? term.term}</h3>
        <p className="mt-1 text-xs text-primary">{categoryLabel(term.category)}</p>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{term.shortDefinition}</p>
      </article>
    </Link>
  );
}
