"use client";

import { useState } from "react";
import printStyles from "@/components/arcane-tools/auxiliary-panzer/auxiliary-panzer-print.module.css";
import styles from "@/components/arcane-tools/oracle.module.css";
import { syncSpellcastingDerived } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { formatModifier, getAbilityModifier } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { AP_ABILITY_KEYS, AP_ABILITY_LABELS } from "@/lib/arcane-tools/auxiliary-panzer/types";

type Props = {
  draft: AuxiliaryPanzerCharacterDraft;
};

export function PrintCharacterSheet({ draft }: Props) {
  const [includeNotes, setIncludeNotes] = useState(false);
  const [includeAvatar, setIncludeAvatar] = useState(false);
  const spellcasting = syncSpellcastingDerived(draft.spellcasting, draft) ?? { spells: [], spellSlots: [] };

  const features = [
    ...(draft.classFeatures ?? []),
    ...(draft.speciesTraits ?? []),
    ...(draft.backgroundFeatures ?? []),
    ...(draft.feats ?? []),
    ...(draft.customFeaturesJson ?? []),
  ];

  return (
    <>
      <div className={`${printStyles.printNoPrint} ${styles.panel} rounded-sm mb-6`}>
        <h2 className={styles.sectionLabel}>Print Options</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={includeNotes} onChange={(e) => setIncludeNotes(e.target.checked)} />
            Include private notes
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={includeAvatar} onChange={(e) => setIncludeAvatar(e.target.checked)} />
            Include avatar
          </label>
        </div>
        <button type="button" className={`${styles.chip} mt-4`} onClick={() => window.print()}>
          Print dossier
        </button>
      </div>

      <article className={printStyles.printRoot}>
        <header className={printStyles.printSection}>
          <h1>{draft.characterName || "Character Dossier"}</h1>
          <p className={printStyles.printMuted}>
            {[draft.speciesName, draft.className, draft.backgroundName, `Level ${draft.level ?? 1}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {includeAvatar && draft.avatar?.portraitUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={draft.avatar.portraitUrl}
              alt={draft.avatar.altText ?? "Portrait"}
              className="mt-3 max-h-32"
            />
          ) : null}
        </header>

        <section className={printStyles.printSection}>
          <h2>Vital Systems</h2>
          <table className={printStyles.printTable}>
            <tbody>
              <tr><th>AC</th><td>{draft.armorClass ?? "—"}</td></tr>
              <tr><th>HP</th><td>{draft.currentHitPoints ?? "—"} / {draft.maxHitPoints ?? "—"}</td></tr>
              <tr><th>Initiative</th><td>{draft.initiative ?? "—"}</td></tr>
              <tr><th>Speed</th><td>{draft.speed ?? "—"} ft</td></tr>
              <tr><th>Proficiency</th><td>+{draft.proficiencyBonus ?? 2}</td></tr>
            </tbody>
          </table>
        </section>

        <section className={printStyles.printSection}>
          <h2>Ability Core</h2>
          <table className={printStyles.printTable}>
            <thead>
              <tr><th>Ability</th><th>Score</th><th>Mod</th></tr>
            </thead>
            <tbody>
              {AP_ABILITY_KEYS.map((key) => {
                const score = draft.abilityScores?.[key] ?? 10;
                return (
                  <tr key={key}>
                    <td>{AP_ABILITY_LABELS[key]}</td>
                    <td>{score}</td>
                    <td>{formatModifier(getAbilityModifier(score))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {(draft.savingThrowProficiencies ?? []).length > 0 ? (
          <section className={printStyles.printSection}>
            <h2>Save Lattice</h2>
            <p>{draft.savingThrowProficiencies!.join(", ")}</p>
          </section>
        ) : null}

        {(draft.skillProficiencies ?? []).length > 0 ? (
          <section className={printStyles.printSection}>
            <h2>Skill Matrix</h2>
            <p>{draft.skillProficiencies!.join(", ")}</p>
          </section>
        ) : null}

        {(draft.attacks ?? []).length > 0 ? (
          <section className={printStyles.printSection}>
            <h2>Attack Console</h2>
            <table className={printStyles.printTable}>
              <thead>
                <tr><th>Attack</th><th>Bonus</th><th>Damage</th></tr>
              </thead>
              <tbody>
                {(draft.attacks ?? []).map((a) => (
                  <tr key={a.id}>
                    <td>{a.name}</td>
                    <td>{a.attackBonus != null ? `+${a.attackBonus}` : "—"}</td>
                    <td>{a.damage ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}

        {(spellcasting.spellSlots ?? []).length > 0 ? (
          <section className={printStyles.printSection}>
            <h2>Spell Slots</h2>
            <table className={printStyles.printTable}>
              <thead>
                <tr><th>Level</th><th>Used</th><th>Max</th></tr>
              </thead>
              <tbody>
                {(spellcasting.spellSlots ?? []).map((s) => (
                  <tr key={s.level}>
                    <td>{s.level}</td>
                    <td>{s.used}</td>
                    <td>{s.max}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}

        {(spellcasting.spells ?? []).length > 0 ? (
          <section className={printStyles.printSection}>
            <h2>Spell Grid</h2>
            <ul>
              {(spellcasting.spells ?? []).map((s) => (
                <li key={s.id}>
                  <strong>{s.name}</strong> (Lv {s.level})
                  {s.summary ? ` — ${s.summary}` : ""}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {features.length > 0 ? (
          <section className={printStyles.printSection}>
            <h2>Trait Archive</h2>
            <ul>
              {features.map((f) => (
                <li key={f.id}>
                  <strong>{f.name}</strong>
                  {f.uses?.max != null ? ` (${f.uses.current ?? f.uses.max}/${f.uses.max})` : ""}
                  {f.summary ? `: ${f.summary}` : ""}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {(draft.equipment ?? []).length > 0 ? (
          <section className={printStyles.printSection}>
            <h2>Loadout Bay</h2>
            <ul>
              {(draft.equipment ?? []).map((e) => (
                <li key={e.id}>
                  {e.name}
                  {e.quantity > 1 ? ` x${e.quantity}` : ""}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {includeNotes && draft.notes ? (
          <section className={printStyles.printSection}>
            <h2>Field Notes</h2>
            <p style={{ whiteSpace: "pre-wrap" }}>{draft.notes}</p>
          </section>
        ) : null}

        <footer className={printStyles.printMuted}>
          Fictional tabletop character dossier. Not an official rules reference.
        </footer>
      </article>
    </>
  );
}
