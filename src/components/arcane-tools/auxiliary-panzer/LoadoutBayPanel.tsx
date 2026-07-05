"use client";

import styles from "@/components/arcane-tools/oracle.module.css";
import { AP_SAFETY_COPY, type AuxiliaryPanzerCharacterDraft, type AuxiliaryPanzerEquipment } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { AUXILIARY_PANZER_EQUIPMENT } from "@/lib/arcane-tools/auxiliary-panzer/seed-data";
import { nextAuxiliaryPanzerId } from "@/lib/arcane-tools/auxiliary-panzer/client-utils";
import { cn } from "@/lib/utils";

type Props = {
  draft: AuxiliaryPanzerCharacterDraft;
  onChange?: (patch: Partial<AuxiliaryPanzerCharacterDraft>) => void;
  readOnly?: boolean;
};

export function LoadoutBayPanel({ draft, onChange, readOnly = false }: Props) {
  const equipment = draft.equipment ?? [];
  const editable = !readOnly && onChange;

  function addFromSeed(slug: string) {
    const seed = AUXILIARY_PANZER_EQUIPMENT.find((e) => e.slug === slug);
    if (!seed) return;
    const item: AuxiliaryPanzerEquipment = {
      id: nextAuxiliaryPanzerId(`eq-${slug}`),
      name: seed.name,
      category: seed.category === "adventuring-gear" ? "gear" : (seed.category as AuxiliaryPanzerEquipment["category"]),
      quantity: 1,
      weight: seed.weight,
      description: seed.summary,
      source: "seed",
    };
    onChange?.({ equipment: [...equipment, item] });
  }

  function removeItem(id: string) {
    onChange?.({ equipment: equipment.filter((e) => e.id !== id) });
  }

  function updateItem(id: string, patch: Partial<AuxiliaryPanzerEquipment>) {
    onChange?.({
      equipment: equipment.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  }

  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>Loadout Bay</h2>
      <p className={`${styles.safetyNotice} ${styles.safetyCompact} mt-3`}>{AP_SAFETY_COPY}</p>

      {equipment.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No equipment logged yet.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {equipment.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-2 border border-border p-2">
              {editable ? (
                <>
                  <input
                    className={`${styles.input} flex-1 min-w-[8rem]`}
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  />
                  <input
                    type="number"
                    min={1}
                    className={`${styles.input} w-16 text-center`}
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, { quantity: parseInt(e.target.value, 10) || 1 })}
                  />
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={item.equipped ?? false}
                      onChange={() => updateItem(item.id, { equipped: !item.equipped })}
                    />
                    Equipped
                  </label>
                  <button type="button" className={styles.chip} onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </>
              ) : (
                <>
                  <span className="font-medium">{item.name}</span>
                  <span className="text-sm text-muted-foreground">×{item.quantity}</span>
                  {item.equipped ? <span className={styles.previewChip}>Equipped</span> : null}
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {editable ? (
        <div className="mt-4">
          <p className={styles.sectionLabel}>Add from seed catalog</p>
          <div className={`${styles.chipGrid} mt-2`}>
            {AUXILIARY_PANZER_EQUIPMENT.filter((e) => e.enabled).slice(0, 12).map((e) => (
              <button key={e.id} type="button" className={styles.chip} onClick={() => addFromSeed(e.slug)}>
                {e.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={cn(styles.chip, "mt-3")}
            onClick={() =>
              onChange?.({
                equipment: [
                  ...equipment,
                  {
                    id: nextAuxiliaryPanzerId("eq-custom"),
                    name: "Custom Item",
                    category: "custom",
                    quantity: 1,
                  },
                ],
              })
            }
          >
            + Custom item
          </button>
        </div>
      ) : null}
    </section>
  );
}
