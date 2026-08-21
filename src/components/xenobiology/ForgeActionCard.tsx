import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/xenobiology/xenobiology.module.css";

export function ForgeActionCard({
  title,
  description,
  statusNote,
  href,
  ctaLabel,
  disabled = false,
}: {
  title: string;
  description: string;
  statusNote?: string;
  href?: string;
  ctaLabel?: string;
  disabled?: boolean;
}) {
  return (
    <article className={styles.panel}>
      <h2 className={styles.cardTitle}>{title}</h2>
      <p className={styles.cardCopy}>{description}</p>
      {statusNote ? <p className={`${styles.cardCopy} mt-2 italic`}>{statusNote}</p> : null}
      {href && ctaLabel ? (
        <div className={styles.ctaRow}>
          {disabled ? (
            <CommandButton disabled aria-disabled="true">
              {ctaLabel}
            </CommandButton>
          ) : (
            <Link href={href}>
              <CommandButton>{ctaLabel}</CommandButton>
            </Link>
          )}
        </div>
      ) : null}
    </article>
  );
}
