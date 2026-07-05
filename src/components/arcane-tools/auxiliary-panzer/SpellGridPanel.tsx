"use client";

import styles from "@/components/arcane-tools/oracle.module.css";
import type { AuxiliaryPanzerCharacterDraft, AuxiliaryPanzerSpell } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { syncSpellcastingDerived } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { nextAuxiliaryPanzerId } from "@/lib/arcane-tools/auxiliary-panzer/client-utils";
import { cn } from "@/lib/utils";

type Props = {
  draft: AuxiliaryPanzerCharacterDraft;
  onChange?: (patch: Partial<AuxiliaryPanzerCharacterDraft>) => void;
  readOnly?: boolean;
};

export function SpellGridPanel({ draft, onChange, readOnly = false }: Props) {
  const spellcasting = syncSpellcastingDerived(draft.spellcasting, draft) ?? { spells: [], spellSlots: [] };
  const spells = spellcasting.spells ?? [];
  const editable = !readOnly && onChange;

  function updateSpellcasting(patch: Partial<NonNullable<AuxiliaryPanzerCharacterDraft["spellcasting"]>>) {
    onChange?.({ spellcasting: { ...spellcasting, ...patch } });
  }

  function addSpell() {
    const spell: AuxiliaryPanzerSpell = {
      id: nextAuxiliaryPanzerId("spell"),
      name: "New Spell",
      level: 0,
      prepared: true,
    };
    updateSpellcasting({ spells: [...spells, spell] });
  }

  function updateSpell(id: string, patch: Partial<AuxiliaryPanzerSpell>) {
    updateSpellcasting({
      spells: spells.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  }

  function removeSpell(id: string) {
    updateSpellcasting({ spells: spells.filter((s) => s.id !== id) });
  }

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Spell Grid</h2>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <span>Save DC: {spellcasting.spellSaveDC ?? "—"}</span>
        <span>Attack: {spellcasting.spellAttackBonus != null ? `+${spellcasting.spellAttackBonus}` : "—"}</span>
        {spellcasting.spellcastingAbility ? (
          <span className="text-muted-foreground">Ability: {spellcasting.spellcastingAbility}</span>
        ) : null}
      </div>

      {spells.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No spells logged. Optional for non-casters.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {spells.map((spell) => (
            <li key={spell.id} className="border border-border p-2">
              {editable ? (
                <div className="flex flex-wrap gap-2">
                  <input
                    className={`${styles.input} flex-1 min-w-[8rem]`}
                    value={spell.name}
                    onChange={(e) => updateSpell(spell.id, { name: e.target.value })}
                  />
                  <input
                    type="number"
                    min={0}
                    max={9}
                    className={`${styles.input} w-16 text-center`}
                    value={spell.level}
                    onChange={(e) => updateSpell(spell.id, { level: parseInt(e.target.value, 10) || 0 })}
                  />
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={spell.prepared ?? false}
                      onChange={() => updateSpell(spell.id, { prepared: !spell.prepared })}
                    />
                    Prepared
                  </label>
                  <button type="button" className={styles.chip} onClick={() => removeSpell(spell.id)}>
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="font-medium">{spell.name}</span>
                  <span className={styles.previewChip}>Lv {spell.level}</span>
                  {spell.prepared ? <span className={styles.previewChip}>Prepared</span> : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {editable ? (
        <button type="button" className={cn(styles.chip, "mt-4")} onClick={addSpell}>
          + Add spell
        </button>
      ) : null}
    </section>
  );
}
