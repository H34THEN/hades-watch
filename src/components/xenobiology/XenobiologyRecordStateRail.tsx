import styles from "@/components/xenobiology/xenobiology.module.css";

export type RecordStateChip = {
  label: string;
  value: string;
  tone?: "default" | "private" | "sealed" | "public" | "assist";
};

export function XenobiologyRecordStateRail({
  chips,
  caption,
}: {
  chips: RecordStateChip[];
  caption?: string;
}) {
  return (
    <section className={`${styles.panel} mb-6`} aria-label="Record state">
      {caption ? <p className={styles.sectionLabel}>{caption}</p> : null}
      <ul className={styles.stateRail}>
        {chips.map((chip) => (
          <li
            key={`${chip.label}-${chip.value}`}
            className={`${styles.stateChip} ${styles[`stateChip_${chip.tone ?? "default"}`]}`}
          >
            <span className={styles.stateChipLabel}>{chip.label}</span>
            <span className={styles.stateChipValue}>{chip.value}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function buildRecordStateChips(input: {
  visibility: string;
  identitySealed: boolean;
  identityLocked: boolean;
  hasPublication: boolean;
  hasCanonicalName: boolean;
  generatorVersion: string | null;
  hasEidolonAssistance: boolean;
}): RecordStateChip[] {
  return [
    {
      label: "Visibility",
      value: input.hasPublication ? "Published observation" : input.visibility === "private" ? "Private" : input.visibility,
      tone: input.hasPublication ? "public" : "private",
    },
    {
      label: "Identity",
      value: input.identityLocked
        ? "Locked"
        : input.identitySealed
          ? "Sealed"
          : "Unsealed",
      tone: input.identitySealed || input.identityLocked ? "sealed" : "default",
    },
    {
      label: "Naming",
      value: input.hasCanonicalName ? "Canonical" : "Unnamed",
      tone: "default",
    },
    {
      label: "Synthesis",
      value: input.generatorVersion?.includes("v1")
        ? "Xeno Engine v1"
        : input.generatorVersion
          ? "Recorded"
          : "Manual / imported",
      tone: "default",
    },
    {
      label: "Assistance",
      value: input.hasEidolonAssistance ? "EID0LON consulted" : "None",
      tone: input.hasEidolonAssistance ? "assist" : "default",
    },
  ];
}
