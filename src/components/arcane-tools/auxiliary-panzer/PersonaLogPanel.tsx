"use client";

import styles from "@/components/arcane-tools/oracle.module.css";
import type { AuxiliaryPanzerCharacterDraft, AuxiliaryPanzerPersonality } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { pickRandomEntry } from "@/lib/arcane-tools/auxiliary-panzer/client-utils";
import { AUXILIARY_PANZER_PERSONALITY_PROMPTS } from "@/lib/arcane-tools/auxiliary-panzer/seed-data";

type Props = {
  draft: AuxiliaryPanzerCharacterDraft;
  onChange?: (patch: Partial<AuxiliaryPanzerCharacterDraft>) => void;
  readOnly?: boolean;
};

const PERSONA_FIELDS: { key: keyof AuxiliaryPanzerPersonality; label: string; multiline?: boolean }[] = [
  { key: "traits", label: "Traits" },
  { key: "ideals", label: "Ideals" },
  { key: "bonds", label: "Bonds" },
  { key: "flaws", label: "Flaws" },
  { key: "goals", label: "Goals" },
  { key: "backstory", label: "Backstory", multiline: true },
];

export function PersonaLogPanel({ draft, onChange, readOnly = false }: Props) {
  const personality = draft.personality ?? {};
  const editable = !readOnly && onChange;

  function updateField(key: keyof AuxiliaryPanzerPersonality, value: string) {
    const isMultiline = key === "backstory";
    onChange?.({
      personality: {
        ...personality,
        [key]: isMultiline ? value : value.split("\n").filter(Boolean),
      },
    });
  }

  function pickPrompt(field: "traits" | "ideals" | "bonds" | "flaws" | "goals") {
    const prompts = AUXILIARY_PANZER_PERSONALITY_PROMPTS[field];
    const pick = pickRandomEntry(prompts);
    onChange?.({
      personality: {
        ...personality,
        [field]: [...(personality[field] ?? []), pick],
      },
    });
  }

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Persona Log</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Optional roleplay notes. Suggestions only — customize freely.
      </p>

      <div className="mt-4 space-y-4">
        {PERSONA_FIELDS.map(({ key, label, multiline }) => {
          const raw = personality[key];
          const value = multiline
            ? typeof raw === "string"
              ? raw
              : Array.isArray(raw)
                ? raw.join("\n")
                : ""
            : Array.isArray(raw)
              ? raw.join("\n")
              : "";

          return (
            <div key={key}>
              <div className="flex items-center justify-between gap-2">
                <p className={styles.sectionLabel}>{label}</p>
                {editable && key !== "backstory" ? (
                  <button type="button" className={`${styles.chip} min-h-0 px-2 py-1 text-xs`} onClick={() => pickPrompt(key as "traits" | "ideals" | "bonds" | "flaws" | "goals")}>
                    Suggest
                  </button>
                ) : null}
              </div>
              {editable ? (
                multiline ? (
                  <textarea
                    className={`${styles.textarea} mt-2`}
                    value={value}
                    onChange={(e) => updateField(key, e.target.value)}
                    rows={4}
                  />
                ) : (
                  <textarea
                    className={`${styles.textarea} mt-2`}
                    value={value}
                    onChange={(e) => updateField(key, e.target.value)}
                    rows={2}
                    placeholder="One per line"
                  />
                )
              ) : value ? (
                <p className="mt-2 whitespace-pre-wrap text-sm">{value}</p>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">—</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
