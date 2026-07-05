"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { AbilityCorePanel } from "@/components/arcane-tools/auxiliary-panzer/AbilityCorePanel";
import { SkillMatrixPanel } from "@/components/arcane-tools/auxiliary-panzer/SkillMatrixPanel";
import { LoadoutBayPanel } from "@/components/arcane-tools/auxiliary-panzer/LoadoutBayPanel";
import { SpellGridPanel } from "@/components/arcane-tools/auxiliary-panzer/SpellGridPanel";
import { PersonaLogPanel } from "@/components/arcane-tools/auxiliary-panzer/PersonaLogPanel";
import { AvatarForgePanel } from "@/components/arcane-tools/auxiliary-panzer/AvatarForgePanel";
import {
  createAuxiliaryPanzerCharacterAction,
  updateAuxiliaryPanzerCharacterAction,
} from "@/lib/actions/auxiliary-panzer";
import {
  deriveHitDice,
  deriveMovement,
  getProficiencyBonus,
  calculateInitiative,
  syncSpellcastingDerived,
} from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { createEmptyDraft } from "@/lib/arcane-tools/auxiliary-panzer/draft-defaults";
import {
  AUXILIARY_PANZER_SPECIES,
  AUXILIARY_PANZER_CLASSES,
  AUXILIARY_PANZER_BACKGROUNDS,
  AUXILIARY_PANZER_THEMES,
  AUXILIARY_PANZER_OVERLAYS,
} from "@/lib/arcane-tools/auxiliary-panzer/seed-data";
import {
  AP_BUILDER_STEPS,
  AP_DRAFT_STORAGE_KEY,
  AP_SAFETY_COPY,
  type AuxiliaryPanzerCharacterDraft,
} from "@/lib/arcane-tools/auxiliary-panzer/types";
import { cn } from "@/lib/utils";

type Props = {
  initialDraft?: AuxiliaryPanzerCharacterDraft;
  characterId?: string;
};

export function CharacterBuilderWizard({ initialDraft, characterId }: Props) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState<AuxiliaryPanzerCharacterDraft>(() => {
    if (initialDraft) return initialDraft;
    if (typeof window === "undefined") return createEmptyDraft();
    try {
      const raw = localStorage.getItem(AP_DRAFT_STORAGE_KEY);
      if (raw) return { ...createEmptyDraft(), ...(JSON.parse(raw) as AuxiliaryPanzerCharacterDraft) };
    } catch {
      /* ignore corrupt draft */
    }
    return createEmptyDraft();
  });
  const [buildMode, setBuildMode] = useState<"guided" | "full" | "overlay">("guided");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(() => {
    if (initialDraft || typeof window === "undefined") return null;
    try {
      return localStorage.getItem(AP_DRAFT_STORAGE_KEY) ? "Restored unsaved draft from this browser." : null;
    } catch {
      return null;
    }
  });
  const [pending, startTransition] = useTransition();

  const step = AP_BUILDER_STEPS[stepIndex]!;
  const isEdit = Boolean(characterId);

  useEffect(() => {
    if (isEdit) return;
    try {
      localStorage.setItem(AP_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      /* storage full */
    }
  }, [draft, isEdit]);

  const patchDraft = useCallback((patch: Partial<AuxiliaryPanzerCharacterDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      const level = next.level ?? 1;
      next.proficiencyBonus = getProficiencyBonus(level);
      if (next.abilityScores && next.spellcasting) {
        next.spellcasting = syncSpellcastingDerived(next.spellcasting, next);
      }
      return next;
    });
  }, []);

  function goNext() {
    setStepIndex((i) => Math.min(i + 1, AP_BUILDER_STEPS.length - 1));
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  function clearLocalDraft() {
    localStorage.removeItem(AP_DRAFT_STORAGE_KEY);
    setDraft(createEmptyDraft());
    setStepIndex(0);
    setStatus("Local draft cleared.");
  }

  function handleSave(complete = false) {
    setError(null);
    const payload: AuxiliaryPanzerCharacterDraft = {
      ...draft,
      buildStatus: complete ? "complete" : "draft",
    };
    startTransition(async () => {
      if (characterId) {
        const result = await updateAuxiliaryPanzerCharacterAction(characterId, payload);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        localStorage.removeItem(AP_DRAFT_STORAGE_KEY);
        router.push(`/arcane-tools/auxiliary-panzer/characters/${characterId}`);
        router.refresh();
      } else {
        const result = await createAuxiliaryPanzerCharacterAction(payload);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        localStorage.removeItem(AP_DRAFT_STORAGE_KEY);
        router.push(`/arcane-tools/auxiliary-panzer/characters/${result.data!.characterId}`);
        router.refresh();
      }
    });
  }

  return (
    <div className="pb-24">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {AP_BUILDER_STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={cn(
              styles.chip,
              "min-h-0 px-2 py-1 text-xs",
              i === stepIndex && styles.chipSelected,
            )}
            onClick={() => setStepIndex(i)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <p className={styles.sectionLabel}>
        Step {stepIndex + 1} / {AP_BUILDER_STEPS.length}: {step.label}
      </p>

      {status ? <p className="mt-2 text-sm text-primary">{status}</p> : null}
      {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}

      <div className="mt-4">{renderStep()}</div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[72rem] flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={styles.chip} onClick={goBack} disabled={stepIndex === 0}>
              Back
            </button>
            {stepIndex < AP_BUILDER_STEPS.length - 1 ? (
              <button type="button" className={styles.chip} onClick={goNext}>
                Next
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {!isEdit ? (
              <button type="button" className={styles.chip} onClick={clearLocalDraft}>
                Clear local draft
              </button>
            ) : null}
            <button type="button" className={styles.chip} onClick={() => handleSave(false)} disabled={pending}>
              {pending ? "Saving…" : "Save draft"}
            </button>
            <button
              type="button"
              className={cn(styles.chip, styles.chipSelected)}
              onClick={() => handleSave(true)}
              disabled={pending}
            >
              Save complete
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  function renderStep() {
    switch (step.id) {
      case "mode":
        return (
          <section className={`${styles.panel} rounded-sm`}>
            <h2 className={styles.sectionLabel}>Build Mode</h2>
            <p className="mt-2 text-sm text-muted-foreground">Choose how you want to approach this dossier.</p>
            <div className={`${styles.chipGrid} mt-4`}>
              {(
                [
                  { id: "guided", label: "Guided", desc: "Step through each console panel." },
                  { id: "full", label: "Full Custom", desc: "Manual control over every field." },
                  { id: "overlay", label: "Hades Overlay", desc: "Enable Underwatch registry flavor." },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={cn(styles.chip, buildMode === m.id && styles.chipSelected, "text-left")}
                  onClick={() => {
                    setBuildMode(m.id);
                    if (m.id === "overlay") {
                      patchDraft({
                        hadesWatchOverlay: {
                          enabled: true,
                          mode: "hades_watch",
                          callsign: draft.characterName || undefined,
                        },
                      });
                    }
                  }}
                >
                  <span className="block font-medium">{m.label}</span>
                  <span className="block text-xs text-muted-foreground">{m.desc}</span>
                </button>
              ))}
            </div>
            {buildMode === "overlay" ? (
              <div className="mt-4 space-y-3">
                <p className={styles.sectionLabel}>Overlay mode</p>
                <div className={styles.chipGrid}>
                  {AUXILIARY_PANZER_OVERLAYS.filter((o) => o.enabled).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={cn(
                        styles.chip,
                        draft.hadesWatchOverlay?.mode === o.mode && styles.chipSelected,
                      )}
                      onClick={() =>
                        patchDraft({
                          hadesWatchOverlay: {
                            ...draft.hadesWatchOverlay,
                            enabled: true,
                            mode: o.mode,
                          },
                        })
                      }
                    >
                      {o.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        );

      case "identity":
        return (
          <section className={`${styles.panel} rounded-sm space-y-4`}>
            <h2 className={styles.sectionLabel}>Identity</h2>
            <Field label="Character name" required>
              <input
                className={styles.input}
                value={draft.characterName ?? ""}
                onChange={(e) => patchDraft({ characterName: e.target.value })}
                placeholder="Operative callsign or name"
              />
            </Field>
            <Field label="Player name">
              <input
                className={styles.input}
                value={draft.playerName ?? ""}
                onChange={(e) => patchDraft({ playerName: e.target.value })}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Level">
                <input
                  type="number"
                  min={1}
                  max={20}
                  className={styles.input}
                  value={draft.level ?? 1}
                  onChange={(e) => patchDraft({ level: parseInt(e.target.value, 10) || 1 })}
                />
              </Field>
              <Field label="Alignment">
                <input
                  className={styles.input}
                  value={draft.alignment ?? ""}
                  onChange={(e) => patchDraft({ alignment: e.target.value })}
                  placeholder="Optional"
                />
              </Field>
              <Field label="Pronouns">
                <input
                  className={styles.input}
                  value={draft.pronouns ?? ""}
                  onChange={(e) => patchDraft({ pronouns: e.target.value })}
                />
              </Field>
              <Field label="Subclass / Specialization">
                <input
                  className={styles.input}
                  value={draft.subclassName ?? ""}
                  onChange={(e) => patchDraft({ subclassName: e.target.value })}
                  placeholder="Optional"
                />
              </Field>
            </div>
            <Field label="Appearance notes">
              <textarea
                className={styles.textarea}
                value={draft.appearanceNotes ?? ""}
                onChange={(e) => patchDraft({ appearanceNotes: e.target.value })}
              />
            </Field>
          </section>
        );

      case "species":
        return (
          <OptionPicker
            title="Species Frame"
            items={AUXILIARY_PANZER_SPECIES.filter((s) => s.enabled)}
            selectedId={draft.speciesId}
            onSelect={(item) =>
              patchDraft({
                speciesId: item.id,
                speciesName: item.name,
                speed: deriveMovement(item.defaultSpeed),
                speciesTraits: item.traitPlaceholders ?? [],
                senses: item.senses,
                languages: item.languages,
              })
            }
          />
        );

      case "class":
        return (
          <OptionPicker
            title="Class Engine"
            items={AUXILIARY_PANZER_CLASSES.filter((c) => c.enabled)}
            selectedId={draft.classId}
            onSelect={(item) => {
              const level = draft.level ?? 1;
              patchDraft({
                classId: item.id,
                className: item.name,
                hitDice: deriveHitDice(item.hitDie, level),
                savingThrowProficiencies: item.savingThrowProficiencies ?? [],
                classFeatures: item.featurePlaceholders ?? [],
                spellcasting: item.spellcastingType && item.spellcastingType !== "none"
                  ? {
                      ...draft.spellcasting,
                      spellcastingAbility: item.spellcastingAbility,
                      spellcastingClass: item.name,
                    }
                  : draft.spellcasting,
              });
            }}
          />
        );

      case "background":
        return (
          <OptionPicker
            title="Origin File"
            items={AUXILIARY_PANZER_BACKGROUNDS.filter((b) => b.enabled)}
            selectedId={draft.backgroundId}
            onSelect={(item) =>
              patchDraft({
                backgroundId: item.id,
                backgroundName: item.name,
                backgroundFeatures: item.featurePlaceholder ? [item.featurePlaceholder] : [],
                skillProficiencies: item.skillSuggestions ?? draft.skillProficiencies,
              })
            }
          />
        );

      case "abilities":
        return <AbilityCorePanel draft={draft} onChange={patchDraft} />;

      case "skills":
        return <SkillMatrixPanel draft={draft} onChange={patchDraft} />;

      case "vitals":
        return (
          <section className={`${styles.panel} rounded-sm space-y-4`}>
            <h2 className={styles.sectionLabel}>Vital Systems</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Armor Class">
                <input
                  type="number"
                  className={styles.input}
                  value={draft.armorClass ?? ""}
                  onChange={(e) => patchDraft({ armorClass: parseInt(e.target.value, 10) || undefined })}
                />
              </Field>
              <Field label="Max HP">
                <input
                  type="number"
                  className={styles.input}
                  value={draft.maxHitPoints ?? ""}
                  onChange={(e) => patchDraft({ maxHitPoints: parseInt(e.target.value, 10) || undefined })}
                />
              </Field>
              <Field label="Current HP">
                <input
                  type="number"
                  className={styles.input}
                  value={draft.currentHitPoints ?? ""}
                  onChange={(e) => patchDraft({ currentHitPoints: parseInt(e.target.value, 10) || undefined })}
                />
              </Field>
              <Field label="Speed (ft)">
                <input
                  type="number"
                  className={styles.input}
                  value={draft.speed ?? ""}
                  onChange={(e) => patchDraft({ speed: parseInt(e.target.value, 10) || undefined })}
                />
              </Field>
              <Field label="Initiative (auto from DEX)">
                <input
                  className={styles.input}
                  readOnly
                  value={
                    draft.abilityScores
                      ? calculateInitiative(draft.abilityScores.dexterity ?? 10)
                      : "—"
                  }
                />
              </Field>
              <Field label="Hit dice">
                <input
                  className={styles.input}
                  value={draft.hitDice ?? ""}
                  onChange={(e) => patchDraft({ hitDice: e.target.value })}
                />
              </Field>
            </div>
          </section>
        );

      case "loadout":
        return <LoadoutBayPanel draft={draft} onChange={patchDraft} />;

      case "spells":
        return <SpellGridPanel draft={draft} onChange={patchDraft} />;

      case "traits":
        return (
          <section className={`${styles.panel} rounded-sm space-y-4`}>
            <h2 className={styles.sectionLabel}>Trait Archive</h2>
            <TraitList title="Species traits" items={draft.speciesTraits ?? []} />
            <TraitList title="Class features" items={draft.classFeatures ?? []} />
            <TraitList title="Background features" items={draft.backgroundFeatures ?? []} />
            <TraitList title="Feats" items={draft.feats ?? []} />
            <Field label="Session notes">
              <textarea
                className={styles.textarea}
                value={draft.notes ?? ""}
                onChange={(e) => patchDraft({ notes: e.target.value })}
              />
            </Field>
          </section>
        );

      case "persona":
        return <PersonaLogPanel draft={draft} onChange={patchDraft} />;

      case "avatar":
        return <AvatarForgePanel draft={draft} onChange={patchDraft} />;

      case "theme":
        return (
          <section className={`${styles.panel} rounded-sm`}>
            <h2 className={styles.sectionLabel}>HUD Skin</h2>
            <div className={`${styles.chipGrid} mt-4`}>
              {AUXILIARY_PANZER_THEMES.filter((t) => t.enabled).map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  className={cn(
                    styles.chip,
                    draft.themeJson?.themeSlug === theme.slug && styles.chipSelected,
                    "text-left",
                  )}
                  onClick={() =>
                    patchDraft({
                      themeJson: { ...draft.themeJson, themeSlug: theme.slug, useHudLabels: true },
                    })
                  }
                >
                  <span className="block font-medium">{theme.name}</span>
                  <span className="block text-xs text-muted-foreground">{theme.summary}</span>
                </button>
              ))}
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.themeJson?.useHudLabels ?? true}
                onChange={() =>
                  patchDraft({
                    themeJson: {
                      ...draft.themeJson,
                      useHudLabels: !(draft.themeJson?.useHudLabels ?? true),
                    },
                  })
                }
              />
              Use HUD labels (Force Core, Reflex Core, etc.)
            </label>
          </section>
        );

      case "review":
        return (
          <section className={`${styles.panel} rounded-sm space-y-4`}>
            <h2 className={styles.sectionLabel}>Review / Save</h2>
            <p className={`${styles.safetyNotice} ${styles.safetyCompact}`}>{AP_SAFETY_COPY}</p>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <ReviewRow label="Name" value={draft.characterName || "Unnamed"} />
              <ReviewRow label="Level" value={String(draft.level ?? 1)} />
              <ReviewRow label="Species" value={draft.speciesName ?? "—"} />
              <ReviewRow label="Class" value={draft.className ?? "—"} />
              <ReviewRow label="Background" value={draft.backgroundName ?? "—"} />
              <ReviewRow label="Theme" value={draft.themeJson?.themeSlug ?? "panzer-terminal"} />
              <ReviewRow label="Skills" value={String(draft.skillProficiencies?.length ?? 0)} />
              <ReviewRow label="Equipment" value={String(draft.equipment?.length ?? 0)} />
            </dl>
            {characterId ? (
              <Link href={`/arcane-tools/auxiliary-panzer/characters/${characterId}`} className={styles.chip}>
                View dossier
              </Link>
            ) : null}
          </section>
        );

      default:
        return null;
    }
  }
}

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className={styles.sectionLabel}>
        {label}
        {required ? " *" : ""}
      </span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

function OptionPicker<T extends { id: string; name: string; summary: string; icon?: string }>({
  title,
  items,
  selectedId,
  onSelect,
}: {
  title: string;
  items: T[];
  selectedId?: string;
  onSelect: (item: T) => void;
}) {
  return (
    <section className={`${styles.panel} rounded-sm`}>
      <h2 className={styles.sectionLabel}>{title}</h2>
      <div className={`${styles.deckGrid} mt-4`}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={cn(
              styles.cardFace,
              selectedId === item.id && styles.panelAccent,
              "text-left cursor-pointer",
            )}
            onClick={() => onSelect(item)}
          >
            <p className={styles.cardGlyph}>{item.icon?.replace("icon://ap/", "") ?? title}</p>
            <p className={styles.cardStandardName}>{item.name}</p>
            <p className="mt-2 text-xs text-muted-foreground line-clamp-3">{item.summary}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

function TraitList({ title, items }: { title: string; items: { name: string; summary: string }[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className={styles.sectionLabel}>{title}</p>
      <ul className="mt-2 space-y-1 text-sm">
        {items.map((t) => (
          <li key={t.name}>
            <strong>{t.name}</strong> — {t.summary}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2 border-b border-border/50 py-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-mono text-right">{value}</dd>
    </div>
  );
}
