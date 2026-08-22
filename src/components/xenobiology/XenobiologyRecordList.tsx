import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { entityTypeLabel } from "@/lib/xenobiology/enums";
import type { XenobiologyRecordSummary } from "@/lib/xenobiology/queries";

export function XenobiologyRecordList({ records }: { records: XenobiologyRecordSummary[] }) {
  if (records.length === 0) {
    return (
      <div className={styles.zeroState} role="status">
        No private field records yet. Start with synthesis or a blank workshop record.
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link href="/xenobiology/generate">
            <CommandButton>Start synthesis</CommandButton>
          </Link>
          <Link href="/xenobiology/new">
            <CommandButton>Blank field record</CommandButton>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {records.map((record) => (
        <li key={record.id}>
          <Link href={`/xenobiology/record/${record.id}`} className="block no-underline">
            <article className={`${styles.panel} transition-colors hover:border-primary/40`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className={styles.cardTitle}>{record.title}</h2>
                  <p className={styles.cardCopy}>
                    {entityTypeLabel(record.entityType)} · {record.visibility.toUpperCase()} ·{" "}
                    {record.displayFingerprint ? "SEALED" : "UNSEALED"}
                  </p>
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                  {record.displayFingerprint ?? "Identity not sealed"}
                </p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Updated {record.updatedAt.toLocaleString()}
              </p>
            </article>
          </Link>
        </li>
      ))}
    </ul>
  );
}
