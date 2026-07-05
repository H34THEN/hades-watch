"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, useTransition } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { CharacterQuickActions } from "@/components/arcane-tools/auxiliary-panzer/CharacterQuickActions";
import { patchAuxiliaryPanzerCharacterAction } from "@/lib/actions/auxiliary-panzer";
import { syncSpellcastingDerived } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import {
  adjustHitPoints,
  applyRestToDraft,
  DEATH_SAVE_COPY,
  FICTIONAL_TRACKING_COPY,
  resetAllSpellSlots,
  REST_HELPER_COPY,
  setCurrentHitPoints,
  setTemporaryHitPoints,
  toggleSpellSlotUsed,
  updateFeatureUses,
  type RestType,
} from "@/lib/arcane-tools/auxiliary-panzer/trackers";
import type {
  AuxiliaryPanzerCharacterDraft,
  AuxiliaryPanzerFeature,
} from "@/lib/arcane-tools/auxiliary-panzer/types";
import { AP_ABILITY_KEYS, AP_ABILITY_LABELS } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { formatModifier, getAbilityModifier } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { cn } from "@/lib/utils";

type FeatureRow = {
  feature: AuxiliaryPanzerFeature;
  source: "class" | "species" | "background" | "feat" | "custom";
};

const SECTIONS = [
  "vitals",
  "attacks",
  "spells",
  "traits",
  "skills",
  "saves",
  "loadout",
  "notes",
] as const;

type Props = {
  characterId: string;
  initialDraft: AuxiliaryPanzerCharacterDraft;
};

export function PlayTableMode({ characterId, initialDraft }: Props) {
  const [draft, setDraft] = useState(initialDraft);
  const [pending, startTransition] = useTransition();
  const [hpInput, setHpInput] = useState("");
  const [tempHpInput, setTempHpInput] = useState("");
  const [quickNote, setQuickNote] = useState("");
  const [activeSection, setActiveSection] = useState<(typeof SECTIONS)[number]>("vitals");

  const spellcasting = useMemo(
    () => syncSpellcastingDerived(draft.spellcasting, draft) ?? { spells: [], spellSlots: [] },
    [draft],
  );

  const features = useMemo(() => collectFeatures(draft), [draft]);

  const save = useCallback(
    (next: AuxiliaryPanzerCharacterDraft) => {
      setDraft(next);
      startTransition(async () => {
        await patchAuxiliaryPanzerCharacterAction(characterId, next);
      });
    },
    [characterId],
  );

  function confirmRest(rest: RestType, label: string) {
    if (!confirm(`Apply ${label}? This updates trackers based on your saved reset settings.`)) return;
    save(applyRestToDraft(draft, rest));
  }

  const deathSaves = draft.playStateJson?.deathSaves;
  const hitDiceUsed = draft.playStateJson?.hitDiceUsed ?? 0;
  const hitDiceTotal = parseHitDiceTotal(draft.hitDice, draft.level);

  return (
    <div className="space-y-4 pb-24">
      <header className={`${styles.panel} rounded-sm sticky top-0 z-20 bg-background/95 backdrop-blur-sm`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex gap-3">
            {draft.avatar?.portraitUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={draft.avatar.portraitUrl}
                alt={draft.avatar.altText ?? draft.characterName ?? "Portrait"}
                className="h-14 w-14 rounded-sm object-cover border border-border"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center border border-dashed border-border text-xs text-muted-foreground">
                No portrait
              </div>
            )}
            <div>
              <p className={styles.actionLabel}>Play Table Mode</p>
              <h1 className="font-mono text-xl">{draft.characterName || "Unnamed Operative"}</h1>
              <p className="text-sm text-muted-foreground">
                {[draft.speciesName, draft.className, `Lv ${draft.level ?? 1}`].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <CharacterQuickActions
            characterId={characterId}
            variant="compact"
            isArchived={draft.buildStatus === "archived"}
          />
        </div>

        <nav className={`${styles.chipGrid} mt-4`} aria-label="Play sections">
          {SECTIONS.map((id) => (
            <button
              key={id}
              type="button"
              className={cn(styles.chip, activeSection === id && styles.chipSelected)}
              onClick={() => setActiveSection(id)}
            >
              {sectionLabel(id)}
            </button>
          ))}
        </nav>
      </header>

      <p className="text-xs text-muted-foreground">{FICTIONAL_TRACKING_COPY}</p>

      {activeSection === "vitals" ? (
        <section className={`${styles.panel} rounded-sm`} id="vitals">
          <h2 className={styles.sectionLabel}>Vital Systems</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <BigStat label="HP" value={`${draft.currentHitPoints ?? "—"} / ${draft.maxHitPoints ?? "—"}`} />
            <BigStat label="Temp HP" value={draft.temporaryHitPoints ?? 0} />
            <BigStat label="AC" value={draft.armorClass ?? "—"} />
            <BigStat label="Initiative" value={draft.initiative ?? "—"} />
            <BigStat label="Speed" value={draft.speed != null ? `${draft.speed} ft` : "—"} />
            <BigStat label="Proficiency" value={`+${draft.proficiencyBonus ?? 2}`} />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <TapButton label="-1" onClick={() => save(adjustHitPoints(draft, -1))} disabled={pending} />
            <TapButton label="+1" onClick={() => save(adjustHitPoints(draft, 1))} disabled={pending} />
            <TapButton
              label="Damage"
              onClick={() => {
                const n = parseInt(prompt("Damage amount?", "1") ?? "", 10);
                if (!Number.isFinite(n)) return;
                save(adjustHitPoints(draft, -Math.abs(n)));
              }}
              disabled={pending}
            />
            <TapButton
              label="Heal"
              onClick={() => {
                const n = parseInt(prompt("Heal amount?", "1") ?? "", 10);
                if (!Number.isFinite(n)) return;
                save(adjustHitPoints(draft, Math.abs(n)));
              }}
              disabled={pending}
            />
            <div className="flex items-center gap-1">
              <input
                type="number"
                className={`${styles.input} w-20`}
                placeholder="Set"
                value={hpInput}
                onChange={(e) => setHpInput(e.target.value)}
                aria-label="Set current HP"
              />
              <TapButton
                label="Set HP"
                onClick={() => {
                  const n = parseInt(hpInput, 10);
                  if (!Number.isFinite(n)) return;
                  save(setCurrentHitPoints(draft, n));
                  setHpInput("");
                }}
                disabled={pending}
              />
            </div>
            <div className="flex items-center gap-1">
              <input
                type="number"
                className={`${styles.input} w-20`}
                placeholder="Temp"
                value={tempHpInput}
                onChange={(e) => setTempHpInput(e.target.value)}
                aria-label="Temporary HP"
              />
              <TapButton
                label="Temp HP"
                onClick={() => {
                  const n = parseInt(tempHpInput, 10);
                  if (!Number.isFinite(n)) return;
                  save(setTemporaryHitPoints(draft, n));
                  setTempHpInput("");
                }}
                disabled={pending}
              />
              <TapButton label="Clear Temp" onClick={() => save(setTemporaryHitPoints(draft, null))} disabled={pending} />
            </div>
          </div>

          {hitDiceTotal > 0 ? (
            <div className="mt-4">
              <p className={styles.sectionLabel}>Hit Dice</p>
              <p className="font-mono text-lg">
                {Math.max(0, hitDiceTotal - hitDiceUsed)} / {hitDiceTotal} remaining
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <TapButton
                  label="Use 1"
                  onClick={() =>
                    save({
                      ...draft,
                      playStateJson: {
                        ...draft.playStateJson,
                        hitDiceUsed: Math.min(hitDiceTotal, hitDiceUsed + 1),
                      },
                    })
                  }
                  disabled={pending}
                />
                <TapButton
                  label="Restore 1"
                  onClick={() =>
                    save({
                      ...draft,
                      playStateJson: {
                        ...draft.playStateJson,
                        hitDiceUsed: Math.max(0, hitDiceUsed - 1),
                      },
                    })
                  }
                  disabled={pending}
                />
              </div>
            </div>
          ) : null}

          <div className="mt-6 border-t border-border pt-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={deathSaves?.enabled ?? false}
                onChange={() =>
                  save({
                    ...draft,
                    playStateJson: {
                      ...draft.playStateJson,
                      deathSaves: {
                        enabled: !(deathSaves?.enabled ?? false),
                        successes: deathSaves?.successes ?? 0,
                        failures: deathSaves?.failures ?? 0,
                      },
                    },
                  })
                }
              />
              Show death save tracker
            </label>
            {deathSaves?.enabled ? (
              <div className="mt-3">
                <p className="text-xs text-muted-foreground">{DEATH_SAVE_COPY}</p>
                <div className="mt-2 flex flex-wrap gap-4">
                  <CounterRow
                    label="Successes"
                    value={deathSaves.successes}
                    max={3}
                    onDec={() =>
                      save({
                        ...draft,
                        playStateJson: {
                          ...draft.playStateJson,
                          deathSaves: {
                            ...deathSaves,
                            successes: Math.max(0, deathSaves.successes - 1),
                          },
                        },
                      })
                    }
                    onInc={() =>
                      save({
                        ...draft,
                        playStateJson: {
                          ...draft.playStateJson,
                          deathSaves: {
                            ...deathSaves,
                            successes: Math.min(3, deathSaves.successes + 1),
                          },
                        },
                      })
                    }
                    onReset={() =>
                      save({
                        ...draft,
                        playStateJson: {
                          ...draft.playStateJson,
                          deathSaves: { ...deathSaves, successes: 0, failures: 0 },
                        },
                      })
                    }
                  />
                  <CounterRow
                    label="Failures"
                    value={deathSaves.failures}
                    max={3}
                    onDec={() =>
                      save({
                        ...draft,
                        playStateJson: {
                          ...draft.playStateJson,
                          deathSaves: {
                            ...deathSaves,
                            failures: Math.max(0, deathSaves.failures - 1),
                          },
                        },
                      })
                    }
                    onInc={() =>
                      save({
                        ...draft,
                        playStateJson: {
                          ...draft.playStateJson,
                          deathSaves: {
                            ...deathSaves,
                            failures: Math.min(3, deathSaves.failures + 1),
                          },
                        },
                      })
                    }
                    onReset={() =>
                      save({
                        ...draft,
                        playStateJson: {
                          ...draft.playStateJson,
                          deathSaves: { ...deathSaves, successes: 0, failures: 0 },
                        },
                      })
                    }
                  />
                </div>
              </div>
            ) : null}
          </div>

          <RestControls onRest={confirmRest} disabled={pending} />
        </section>
      ) : null}

      {activeSection === "attacks" ? (
        <section className={`${styles.panel} rounded-sm`} id="attacks">
          <h2 className={styles.sectionLabel}>Attack Console</h2>
          {(draft.attacks ?? []).length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No attacks logged.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {(draft.attacks ?? []).map((atk) => (
                <li key={atk.id} className="border border-border p-3">
                  <p className="font-medium">{atk.name}</p>
                  <p className="font-mono text-sm">
                    {atk.attackBonus != null ? `+${atk.attackBonus}` : "—"} · {atk.damage ?? "—"}
                    {atk.range ? ` · ${atk.range}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {activeSection === "spells" ? (
        <section className={`${styles.panel} rounded-sm`} id="spells">
          <h2 className={styles.sectionLabel}>Spell Grid</h2>
          <p className="mt-2 text-sm">
            Save DC {spellcasting.spellSaveDC ?? "—"} · Attack{" "}
            {spellcasting.spellAttackBonus != null ? `+${spellcasting.spellAttackBonus}` : "—"}
          </p>

          {(spellcasting.spellSlots ?? []).length > 0 ? (
            <div className="mt-4">
              <p className={styles.sectionLabel}>Spell Slots</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(spellcasting.spellSlots ?? []).map((slot) => (
                  <div key={slot.level} className="border border-border p-2 text-center min-w-[4.5rem]">
                    <p className="text-xs text-muted-foreground">Lv {slot.level}</p>
                    <p className="font-mono text-xl">
                      {slot.used}/{slot.max}
                    </p>
                    <div className="mt-1 flex gap-1 justify-center">
                      <TapButton
                        label="−"
                        onClick={() => save(toggleSpellSlotUsed(draft, slot.level, false))}
                        disabled={pending || slot.used <= 0}
                      />
                      <TapButton
                        label="+"
                        onClick={() => save(toggleSpellSlotUsed(draft, slot.level, true))}
                        disabled={pending || slot.used >= slot.max}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <TapButton
                label="Reset all slots"
                className="mt-3"
                onClick={() => {
                  if (!confirm("Reset all spell slots to unused?")) return;
                  save(resetAllSpellSlots(draft));
                }}
                disabled={pending}
              />
            </div>
          ) : null}

          <ul className="mt-4 space-y-2">
            {(spellcasting.spells ?? []).map((spell) => {
              const pinned = draft.playStateJson?.pinnedSpellIds?.includes(spell.id);
              return (
                <li key={spell.id} className={cn("border border-border p-3", pinned && "border-primary")}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{spell.name}</span>
                    <span className={styles.previewChip}>Lv {spell.level}</span>
                    {spell.prepared ? <span className={styles.previewChip}>Prepared</span> : null}
                    {spell.concentration ? <span className={styles.previewChip}>Conc</span> : null}
                    {spell.ritual ? <span className={styles.previewChip}>Ritual</span> : null}
                    <button
                      type="button"
                      className={styles.chip}
                      onClick={() => {
                        const ids = draft.playStateJson?.pinnedSpellIds ?? [];
                        const next = pinned ? ids.filter((id) => id !== spell.id) : [...ids, spell.id];
                        save({
                          ...draft,
                          playStateJson: { ...draft.playStateJson, pinnedSpellIds: next },
                        });
                      }}
                    >
                      {pinned ? "Unpin" : "Pin"}
                    </button>
                  </div>
                  {spell.summary ? <p className="mt-1 text-sm text-muted-foreground">{spell.summary}</p> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {activeSection === "traits" ? (
        <section className={`${styles.panel} rounded-sm`} id="traits">
          <h2 className={styles.sectionLabel}>Trait Archive</h2>
          {features.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No features with charges logged.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {features.map(({ feature, source }) =>
                feature.uses?.max != null ? (
                  <li key={feature.id} className="border border-border p-3">
                    <p className="font-medium">{feature.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Source: {feature.source} · Reset: {feature.uses.resetOn ?? "custom"}
                    </p>
                    <p className="font-mono text-xl mt-2">
                      Uses {feature.uses.current ?? feature.uses.max}/{feature.uses.max}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <TapButton
                        label="−"
                        onClick={() => save(updateFeatureUses(draft, feature.id, source, -1))}
                        disabled={pending}
                      />
                      <TapButton
                        label="+"
                        onClick={() => save(updateFeatureUses(draft, feature.id, source, 1))}
                        disabled={pending}
                      />
                    </div>
                  </li>
                ) : (
                  <li key={feature.id} className="border border-border p-3">
                    <p className="font-medium">{feature.name}</p>
                    <p className="text-xs text-muted-foreground">Source: {feature.source}</p>
                    {feature.summary ? <p className="mt-1 text-sm">{feature.summary}</p> : null}
                  </li>
                ),
              )}
            </ul>
          )}
          <RestControls onRest={confirmRest} disabled={pending} />
        </section>
      ) : null}

      {activeSection === "skills" ? (
        <section className={`${styles.panel} rounded-sm`} id="skills">
          <h2 className={styles.sectionLabel}>Skill Matrix</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {(draft.skillProficiencies ?? []).map((skill) => (
              <div key={skill} className="border border-border px-3 py-2 text-sm">
                {skill}
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {AP_ABILITY_KEYS.map((key) => {
              const score = draft.abilityScores?.[key] ?? 10;
              return (
                <div key={key} className="border border-border p-2 text-center">
                  <p className="text-xs text-muted-foreground">{AP_ABILITY_LABELS[key]}</p>
                  <p className="font-mono">{formatModifier(getAbilityModifier(score))}</p>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {activeSection === "saves" ? (
        <section className={`${styles.panel} rounded-sm`} id="saves">
          <h2 className={styles.sectionLabel}>Save Lattice</h2>
          <ul className="mt-3 space-y-2">
            {(draft.savingThrowProficiencies ?? []).map((saveName) => (
              <li key={saveName} className="border border-border px-3 py-2">
                {saveName}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {activeSection === "loadout" ? (
        <section className={`${styles.panel} rounded-sm`} id="loadout">
          <h2 className={styles.sectionLabel}>Loadout Bay</h2>
          <ul className="mt-3 space-y-2">
            {(draft.equipment ?? []).map((item) => (
              <li key={item.id} className="border border-border px-3 py-2 text-sm">
                {item.name}
                {item.quantity > 1 ? ` x${item.quantity}` : ""}
                {item.equipped ? " · equipped" : ""}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {activeSection === "notes" ? (
        <section className={`${styles.panel} rounded-sm`} id="notes">
          <h2 className={styles.sectionLabel}>Field Notes</h2>
          <textarea
            className={`${styles.input} mt-3 min-h-[6rem] w-full`}
            placeholder="Quick session note…"
            value={quickNote}
            onChange={(e) => setQuickNote(e.target.value)}
          />
          <Link
            href={`/arcane-tools/auxiliary-panzer/characters/${characterId}/notes`}
            className={`${styles.chip} mt-3 inline-block`}
          >
            Open session log
          </Link>
          {draft.notes ? (
            <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{draft.notes}</p>
          ) : null}
        </section>
      ) : null}

      {pending ? <p className="text-xs text-muted-foreground">Saving…</p> : null}
    </div>
  );
}

function collectFeatures(draft: AuxiliaryPanzerCharacterDraft): FeatureRow[] {
  const rows: FeatureRow[] = [];
  const push = (list: AuxiliaryPanzerFeature[] | undefined, source: FeatureRow["source"]) => {
    for (const f of list ?? []) rows.push({ feature: f, source });
  };
  push(draft.classFeatures, "class");
  push(draft.speciesTraits, "species");
  push(draft.backgroundFeatures, "background");
  push(draft.feats, "feat");
  push(draft.customFeaturesJson, "custom");
  return rows;
}

function parseHitDiceTotal(hitDice: string | undefined, level: number | undefined): number {
  if (!hitDice) return level ?? 0;
  const match = hitDice.match(/^(\d+)d/i);
  if (match) return parseInt(match[1]!, 10);
  return level ?? 0;
}

function sectionLabel(id: (typeof SECTIONS)[number]): string {
  const map: Record<(typeof SECTIONS)[number], string> = {
    vitals: "Vitals",
    attacks: "Attacks",
    spells: "Spells",
    traits: "Traits",
    skills: "Skills",
    saves: "Saves",
    loadout: "Loadout",
    notes: "Notes",
  };
  return map[id];
}

function BigStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-border p-3">
      <p className={styles.sectionLabel}>{label}</p>
      <p className="font-mono text-2xl">{value}</p>
    </div>
  );
}

function TapButton({
  label,
  onClick,
  disabled,
  className,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cn(styles.chip, "min-h-[2.75rem] min-w-[2.75rem] px-4 text-base", className)}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}

function CounterRow({
  label,
  value,
  max,
  onInc,
  onDec,
  onReset,
}: {
  label: string;
  value: number;
  max: number;
  onInc: () => void;
  onDec: () => void;
  onReset: () => void;
}) {
  return (
    <div>
      <p className={styles.sectionLabel}>{label}</p>
      <p className="font-mono text-xl">
        {value}/{max}
      </p>
      <div className="mt-1 flex gap-2">
        <TapButton label="−" onClick={onDec} />
        <TapButton label="+" onClick={onInc} />
        <TapButton label="Reset" onClick={onReset} />
      </div>
    </div>
  );
}

function RestControls({
  onRest,
  disabled,
}: {
  onRest: (rest: RestType, label: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-6 border-t border-border pt-4">
      <p className={styles.sectionLabel}>Rest / Reset</p>
      <p className="mt-1 text-xs text-muted-foreground">{REST_HELPER_COPY}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <TapButton label="Short Rest" onClick={() => onRest("short_rest", "Short Rest")} disabled={disabled} />
        <TapButton label="Long Rest" onClick={() => onRest("long_rest", "Long Rest")} disabled={disabled} />
        <TapButton label="Session Reset" onClick={() => onRest("session", "Session Reset")} disabled={disabled} />
      </div>
    </div>
  );
}
