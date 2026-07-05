"use client";

import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

interface CirceShellClientProps {
  children: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  lowStimulationMode?: boolean;
  reducedMotion?: boolean;
}

export function CirceShellClient({
  children,
  backHref = "/arcane-tools/circe",
  backLabel = "CIRCE Home",
  lowStimulationMode = false,
  reducedMotion = false,
}: CirceShellClientProps) {
  const dimScanlines = lowStimulationMode || reducedMotion;

  return (
    <PageShell variant="dashboard" scanlines={!dimScanlines}>
      <div
        className={cn(styles.shell, lowStimulationMode && styles.lowStim)}
        data-reduced-motion={reducedMotion ? "true" : undefined}
      >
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
