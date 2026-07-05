import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import styles from "@/components/circe/circe.module.css";

interface CirceShellProps {
  children: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}

export function CirceShell({ children, backHref = "/arcane-tools/circe", backLabel = "CIRCE Home" }: CirceShellProps) {
  return (
    <PageShell variant="dashboard" scanlines>
      <div className={styles.shell}>
        <p className="mb-4 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
          <Link href="/arcane-tools" className="hover:text-primary">
            Arcane Tools
          </Link>
          {" · "}
          <Link href={backHref} className="hover:text-primary">
            {backLabel}
          </Link>
        </p>
        {children}
      </div>
    </PageShell>
  );
}
