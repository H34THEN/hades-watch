import { CIRCE_PRIVACY_COPY } from "@/lib/circe/reference-data";
import styles from "@/components/circe/circe.module.css";

export function CircePrivacyNotice({ showCrisis = false }: { showCrisis?: boolean }) {
  return (
    <div className={styles.privacy}>
      <p>{CIRCE_PRIVACY_COPY.privateDefault}</p>
      <p className="mt-2">{CIRCE_PRIVACY_COPY.noDiagnosis}</p>
      <p className="mt-2">{CIRCE_PRIVACY_COPY.colorMeaning}</p>
      <p className="mt-2">{CIRCE_PRIVACY_COPY.deleteAnytime}</p>
      {showCrisis ? <p className="mt-3 text-amber-200/90">{CIRCE_PRIVACY_COPY.crisis}</p> : null}
    </div>
  );
}

export function CirceEmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="py-8 text-center">
      <p className="font-mono text-sm tracking-wide text-primary uppercase">{title}</p>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
