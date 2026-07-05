import type {
  AuxiliaryPanzerCharacterDraft,
  AuxiliaryPanzerFeature,
} from "@/lib/arcane-tools/auxiliary-panzer/types";

export type RestType = "short_rest" | "long_rest" | "session" | "custom";

function resetFeaturesByRest(
  features: AuxiliaryPanzerFeature[],
  rest: RestType,
): AuxiliaryPanzerFeature[] {
  return features.map((f) => {
    if (!f.uses?.max) return f;
    const resetOn = f.uses.resetOn;
    if (!resetOn) return f;
    const shouldReset =
      rest === "session"
        ? resetOn === "session"
        : rest === "short_rest"
          ? resetOn === "short_rest"
          : rest === "long_rest"
            ? resetOn === "short_rest" || resetOn === "long_rest" || resetOn === "daily"
            : false;
    if (!shouldReset) return f;
    return { ...f, uses: { ...f.uses, current: f.uses.max } };
  });
}

function applyFeatureResetToDraft(
  draft: AuxiliaryPanzerCharacterDraft,
  rest: RestType,
): AuxiliaryPanzerCharacterDraft {
  const reset = (list?: AuxiliaryPanzerFeature[]) =>
    list ? resetFeaturesByRest(list, rest) : list;

  const next: AuxiliaryPanzerCharacterDraft = {
    ...draft,
    classFeatures: reset(draft.classFeatures),
    speciesTraits: reset(draft.speciesTraits),
    backgroundFeatures: reset(draft.backgroundFeatures),
    feats: reset(draft.feats),
    customFeaturesJson: reset(draft.customFeaturesJson),
  };

  if (rest === "long_rest") {
    next.playStateJson = {
      ...draft.playStateJson,
      hitDiceUsed: 0,
      deathSaves: draft.playStateJson?.deathSaves
        ? { ...draft.playStateJson.deathSaves, successes: 0, failures: 0 }
        : undefined,
    };
    if (draft.spellcasting?.spellSlots) {
      next.spellcasting = {
        ...draft.spellcasting,
        spellSlots: draft.spellcasting.spellSlots.map((s) => ({ ...s, used: 0 })),
      };
    }
  }

  if (rest === "short_rest") {
    next.playStateJson = {
      ...draft.playStateJson,
      deathSaves: draft.playStateJson?.deathSaves
        ? { ...draft.playStateJson.deathSaves, successes: 0, failures: 0 }
        : undefined,
    };
  }

  return next;
}

export function applyRestToDraft(
  draft: AuxiliaryPanzerCharacterDraft,
  rest: RestType,
): AuxiliaryPanzerCharacterDraft {
  return applyFeatureResetToDraft(draft, rest);
}

export function adjustHitPoints(
  draft: AuxiliaryPanzerCharacterDraft,
  delta: number,
): AuxiliaryPanzerCharacterDraft {
  const current = draft.currentHitPoints ?? draft.maxHitPoints ?? 0;
  const max = draft.maxHitPoints ?? current;
  const next = Math.max(0, Math.min(max, current + delta));
  return { ...draft, currentHitPoints: next };
}

export function setCurrentHitPoints(
  draft: AuxiliaryPanzerCharacterDraft,
  value: number,
): AuxiliaryPanzerCharacterDraft {
  const max = draft.maxHitPoints;
  const next = max != null ? Math.max(0, Math.min(max, value)) : Math.max(0, value);
  return { ...draft, currentHitPoints: next };
}

export function setTemporaryHitPoints(
  draft: AuxiliaryPanzerCharacterDraft,
  value: number | null,
): AuxiliaryPanzerCharacterDraft {
  return {
    ...draft,
    temporaryHitPoints: value == null || value <= 0 ? undefined : value,
  };
}

export function toggleSpellSlotUsed(
  draft: AuxiliaryPanzerCharacterDraft,
  level: number,
  use: boolean,
): AuxiliaryPanzerCharacterDraft {
  const slots = draft.spellcasting?.spellSlots ?? [];
  return {
    ...draft,
    spellcasting: {
      ...draft.spellcasting,
      spells: draft.spellcasting?.spells ?? [],
      spellSlots: slots.map((s) => {
        if (s.level !== level) return s;
        const used = use ? Math.min(s.max, s.used + 1) : Math.max(0, s.used - 1);
        return { ...s, used };
      }),
    },
  };
}

export function resetAllSpellSlots(draft: AuxiliaryPanzerCharacterDraft): AuxiliaryPanzerCharacterDraft {
  if (!draft.spellcasting?.spellSlots?.length) return draft;
  return {
    ...draft,
    spellcasting: {
      ...draft.spellcasting,
      spellSlots: draft.spellcasting.spellSlots.map((s) => ({ ...s, used: 0 })),
    },
  };
}

export function updateFeatureUses(
  draft: AuxiliaryPanzerCharacterDraft,
  featureId: string,
  source: "class" | "species" | "background" | "feat" | "custom",
  delta: number,
): AuxiliaryPanzerCharacterDraft {
  const keyMap = {
    class: "classFeatures",
    species: "speciesTraits",
    background: "backgroundFeatures",
    feat: "feats",
    custom: "customFeaturesJson",
  } as const;
  const key = keyMap[source];
  const list = [...((draft[key] as AuxiliaryPanzerFeature[] | undefined) ?? [])];
  const idx = list.findIndex((f) => f.id === featureId);
  if (idx < 0) return draft;
  const f = list[idx]!;
  if (!f.uses) return draft;
  const max = f.uses.max ?? 0;
  const current = Math.max(0, Math.min(max, (f.uses.current ?? max) + delta));
  list[idx] = { ...f, uses: { ...f.uses, current } };
  return { ...draft, [key]: list };
}

export const REST_HELPER_COPY =
  "Reset helpers use your saved tracker settings. Adjust anything your table handles differently.";

export const FICTIONAL_TRACKING_COPY = "Fictional tabletop tracking only.";

export const DEATH_SAVE_COPY = "Death saves are fictional tabletop mechanics.";
