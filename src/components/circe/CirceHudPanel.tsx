import { cn } from "@/lib/utils";
import styles from "@/components/circe/circe.module.css";

interface CirceHudPanelProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  accent?: boolean;
}

export function CirceHudPanel({ title, children, className, accent }: CirceHudPanelProps) {
  return (
    <section className={cn(styles.panel, accent && styles.panelMagenta, "rounded-sm p-4 sm:p-5", className)}>
      {title ? (
        <h2 className="mb-3 font-mono text-xs tracking-widest text-primary uppercase">{title}</h2>
      ) : null}
      {children}
    </section>
  );
}
