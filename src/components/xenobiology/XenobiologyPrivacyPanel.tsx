import styles from "@/components/xenobiology/xenobiology.module.css";
import { XENOBIOLOGY_PRIVACY_COPY, XENOBIOLOGY_PRIVACY_HEADING } from "@/lib/xenobiology/constants";

export function XenobiologyPrivacyPanel() {
  return (
    <section className={`${styles.panel} ${styles.panelAccent} my-6`} aria-labelledby="xeno-privacy">
      <h2 id="xeno-privacy" className={styles.cardTitle}>
        {XENOBIOLOGY_PRIVACY_HEADING}
      </h2>
      <ul className={styles.privacyList}>
        {XENOBIOLOGY_PRIVACY_COPY.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}
