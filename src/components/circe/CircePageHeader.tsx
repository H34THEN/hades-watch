import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

interface CircePageHeaderProps {
  title: string;
  subtitle?: string;
}

export function CircePageHeader({ title, subtitle }: CircePageHeaderProps) {
  return (
    <header className="mb-6">
      <h1 className={styles.headerTitle}>{title}</h1>
      {subtitle ? <p className={styles.headerSubtitle}>{subtitle}</p> : null}
    </header>
  );
}

interface CirceStatusBannerProps {
  message: string;
  variant?: "default" | "ok";
}

export function CirceStatusBanner({ message, variant = "default" }: CirceStatusBannerProps) {
  return (
    <div className={cn(styles.statusBanner, variant === "ok" && styles.statusOk)} role="status">
      {message}
    </div>
  );
}
