import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { AP_ABILITY_KEYS } from "@/lib/arcane-tools/auxiliary-panzer/types";

export type ValidationIssue = { field: string; message: string; blocking?: boolean };

export function validateCharacterDraft(draft: AuxiliaryPanzerCharacterDraft, mode: "draft" | "complete" = "draft") {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (!draft.characterName?.trim()) {
    errors.push({ field: "characterName", message: "Character name is required.", blocking: true });
  }
  if (!draft.level || draft.level < 1) {
    errors.push({ field: "level", message: "Level must be at least 1.", blocking: true });
  }
  if (!draft.abilityGenerationMethod) {
    errors.push({ field: "abilityGenerationMethod", message: "Ability generation method is required.", blocking: true });
  }

  for (const key of AP_ABILITY_KEYS) {
    const score = draft.abilityScores?.[key];
    if (score == null || score < 1) {
      errors.push({ field: `abilityScores.${key}`, message: `${key} score is required.`, blocking: true });
    } else if (score > 20) {
      warnings.push({ field: `abilityScores.${key}`, message: `${key} score is unusually high.` });
    }
  }

  if (mode === "complete") {
    if (!draft.speciesName?.trim()) {
      errors.push({ field: "speciesName", message: "Species is required to mark complete.", blocking: true });
    }
    if (!draft.className?.trim()) {
      errors.push({ field: "className", message: "Class is required to mark complete.", blocking: true });
    }
    if (draft.maxHitPoints == null) {
      warnings.push({ field: "maxHitPoints", message: "Max HP is unset — confirm intentionally." });
    }
    if (draft.armorClass == null) {
      warnings.push({ field: "armorClass", message: "AC is unset — confirm intentionally." });
    }
  } else {
    if (!draft.speciesName?.trim()) warnings.push({ field: "speciesName", message: "No species selected yet." });
    if (!draft.className?.trim()) warnings.push({ field: "className", message: "No class selected yet." });
  }

  if (draft.spellcasting?.spells?.length && !draft.spellcasting.spellcastingAbility) {
    warnings.push({ field: "spellcasting.spellcastingAbility", message: "Spellcasting ability missing for active spell grid." });
  }

  if (draft.avatar?.portraitUrl && !draft.avatar.altText?.trim()) {
    warnings.push({ field: "avatar.altText", message: "Avatar alt text recommended before export." });
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}
