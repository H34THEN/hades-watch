import styles from "@/components/xenobiology/xenobiology.module.css";
import { XenobiologyProvenanceSummary } from "@/components/xenobiology/XenobiologyProvenanceSummary";
import type { XenobiologyRecord } from "@/generated/prisma/client";

function assistanceFromProvenance(provenance: unknown): boolean {
  if (!provenance || typeof provenance !== "object") return false;
  const raw = JSON.stringify(provenance).toLowerCase();
  return raw.includes("eidolon") || raw.includes("eid0lon") || raw.includes("assistance");
}

export function XenobiologyFieldRecordDossier({ record }: { record: XenobiologyRecord }) {
  const provenance =
    record.generationProvenance && typeof record.generationProvenance === "object"
      ? (record.generationProvenance as Record<string, unknown>)
      : null;
  const seed =
    typeof provenance?.seed === "string"
      ? provenance.seed
      : typeof provenance?.rootSeed === "string"
        ? provenance.rootSeed
        : null;
  const scienceMode =
    typeof provenance?.scienceMode === "string" ? provenance.scienceMode : null;
  const assisted = assistanceFromProvenance(record.generationProvenance);

  const rows = [
    {
      label: "Engine",
      value: record.generatorVersion?.includes("v1")
        ? "Xeno Engine v1 (deterministic)"
        : record.generatorVersion
          ? String(record.generatorVersion)
          : "Not synthesized — manually authored field record",
      note: "Authoritative structured generation when present.",
    },
    {
      label: "Science mode",
      value: scienceMode ? scienceMode.replace(/_/g, " ") : "Not recorded",
    },
    {
      label: "Assistance",
      value: assisted ? "EID0LON consulted" : "None",
      note: assisted
        ? "AI assisted interpretation or handoff. Identity sealing remains a separate user action."
        : undefined,
    },
    {
      label: "Working designation",
      value: record.title,
    },
    {
      label: "Identity",
      value: record.displayFingerprint
        ? `Sealed · ${record.displayFingerprint}`
        : "Unsealed — fingerprint not yet committed",
    },
  ];

  const advanced = [
    record.fullFingerprint
      ? { label: "Full fingerprint", value: record.fullFingerprint }
      : null,
    record.generationRecipeHash
      ? { label: "Recipe hash", value: record.generationRecipeHash }
      : null,
    record.generatorVersion
      ? { label: "Generator version ID", value: record.generatorVersion }
      : null,
    seed ? { label: "Seed", value: seed } : null,
    record.identitySchemaVersion
      ? { label: "Identity schema", value: record.identitySchemaVersion }
      : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className="space-y-4">
      <XenobiologyProvenanceSummary rows={rows} advanced={advanced} />
      <section className={styles.panel} aria-labelledby="privacy-boundary-heading">
        <p className={styles.sectionLabel}>Privacy</p>
        <h2 id="privacy-boundary-heading" className={styles.sectionTitle}>
          What stays private
        </h2>
        <ul className={styles.privacyList}>
          <li>Working title and private field notes remain owner-only until you publish selected public fields.</li>
          <li>Nothing enters the Compendium merely because it was saved here.</li>
          <li>The Stygian Reliquary is never part of Xenobiology records or sync.</li>
        </ul>
      </section>
    </div>
  );
}
