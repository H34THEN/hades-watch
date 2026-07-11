import { ATLAS_EMERGENCY_REMINDERS, ATLAS_SAFETY_COPY } from "@/lib/arcane-tools/asclepian-atlas/safety";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";

export function AsclepianSafetyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={`${styles.safetyNotice} ${compact ? styles.safetyCompact : ""}`}>
      <p>{ATLAS_SAFETY_COPY.primary}</p>
      {!compact ? (
        <>
          <p className="mt-2">{ATLAS_SAFETY_COPY.emergency}</p>
          <p className="mt-2">{ATLAS_SAFETY_COPY.complexity}</p>
          <p className="mt-2 text-xs">{ATLAS_SAFETY_COPY.patterns}</p>
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-mono uppercase tracking-wider">
              Emergency reminder examples (static copy)
            </summary>
            <ul className="mt-2 list-inside list-disc text-xs">
              {ATLAS_EMERGENCY_REMINDERS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        </>
      ) : null}
    </aside>
  );
}

export function AsclepianPrivacyNotice() {
  return (
    <p className="text-xs text-muted-foreground">
      Entries are private to your account. They are not posted to forums, profiles, or public feeds.
    </p>
  );
}
