import styles from "@/components/xenobiology/xenobiology.module.css";
import type { XenobiologyCapabilityStatus } from "@/lib/xenobiology/types";

function statusLabel(status: XenobiologyCapabilityStatus): string {
  switch (status) {
    case "available":
      return "Available";
    case "beta":
      return "Beta";
    case "planned":
      return "Planned";
    case "disabled":
      return "Disabled";
  }
}

export function XenobiologyStatusBadge({
  label,
  detail,
  status,
}: {
  label: string;
  detail: string;
  status: XenobiologyCapabilityStatus;
}) {
  return (
    <div className={styles.statusBadge} aria-label={`${label}: ${detail}. Status ${statusLabel(status)}.`}>
      <span className={styles.sectionLabel}>{label}</span>
      <span className={styles.statusDetail}>{detail}</span>
      <span className="sr-only">({statusLabel(status)})</span>
    </div>
  );
}

export function XenobiologyStatusPanel({
  statuses,
}: {
  statuses: { id: string; label: string; status: XenobiologyCapabilityStatus; detail: string }[];
}) {
  return (
    <section className={`${styles.panel} mb-6`} aria-labelledby="xeno-field-terminal-status">
      <h2 id="xeno-field-terminal-status" className={styles.sectionLabel}>
        Field Terminal Status
      </h2>
      <div className={`${styles.statusRow} mt-3`}>
        {statuses.map((item) => (
          <XenobiologyStatusBadge key={item.id} label={item.label} detail={item.detail} status={item.status} />
        ))}
      </div>
    </section>
  );
}
