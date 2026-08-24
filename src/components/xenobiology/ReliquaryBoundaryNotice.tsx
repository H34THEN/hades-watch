import styles from "@/components/xenobiology/xenobiology.module.css";
import { RELIQUARY_BOUNDARY_COPY, RELIQUARY_BOUNDARY_HEADING } from "@/lib/xenobiology/constants";

export function ReliquaryBoundaryNotice() {
  return (
    <section className={`${styles.panel} ${styles.panelWarning} my-6`} aria-labelledby="reliquary-boundary">
      <h2 id="reliquary-boundary" className={styles.cardTitle}>
        {RELIQUARY_BOUNDARY_HEADING}
      </h2>
      <ul className={styles.boundaryList}>
        {RELIQUARY_BOUNDARY_COPY.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}
