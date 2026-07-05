import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { AP_EXPORT_SCHEMA } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { formatModifier, getAbilityModifier } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { AP_ABILITY_KEYS, AP_ABILITY_LABELS } from "@/lib/arcane-tools/auxiliary-panzer/types";

export function exportCharacterJson(draft: AuxiliaryPanzerCharacterDraft): string {
  const payload = {
    schemaVersion: AP_EXPORT_SCHEMA,
    exportedAt: new Date().toISOString(),
    character: draft,
  };
  return JSON.stringify(payload, null, 2);
}

export function exportCharacterMarkdown(draft: AuxiliaryPanzerCharacterDraft): string {
  const lines: string[] = [];
  lines.push(`# ${draft.characterName || "Character Dossier"}`);
  lines.push("");
  lines.push(`> AUXILIARY PANZER export · ${new Date().toLocaleDateString()}`);
  lines.push("");
  lines.push("## Identity");
  lines.push(`- **Species:** ${draft.speciesName ?? "—"}`);
  lines.push(`- **Class:** ${draft.className ?? "—"}${draft.subclassName ? ` (${draft.subclassName})` : ""}`);
  lines.push(`- **Background:** ${draft.backgroundName ?? "—"}`);
  lines.push(`- **Level:** ${draft.level ?? 1}`);
  if (draft.alignment) lines.push(`- **Alignment:** ${draft.alignment}`);
  if (draft.pronouns) lines.push(`- **Pronouns:** ${draft.pronouns}`);
  lines.push("");
  lines.push("## Ability Core");
  lines.push("| Ability | Score | Mod |");
  lines.push("|---|---:|---:|");
  for (const key of AP_ABILITY_KEYS) {
    const score = draft.abilityScores?.[key] ?? 10;
    lines.push(`| ${AP_ABILITY_LABELS[key]} | ${score} | ${formatModifier(getAbilityModifier(score))} |`);
  }
  lines.push("");
  lines.push("## Vital Systems");
  lines.push(`- **AC:** ${draft.armorClass ?? "—"}`);
  lines.push(`- **HP:** ${draft.currentHitPoints ?? "—"} / ${draft.maxHitPoints ?? "—"}`);
  lines.push(`- **Speed:** ${draft.speed ?? "—"} ft`);
  lines.push(`- **Proficiency:** +${draft.proficiencyBonus ?? 2}`);
  lines.push("");
  if (draft.skillProficiencies?.length) {
    lines.push("## Skill Matrix");
    lines.push(draft.skillProficiencies.map((s) => `- ${s}`).join("\n"));
    lines.push("");
  }
  if (draft.equipment?.length) {
    lines.push("## Loadout Bay");
    for (const item of draft.equipment) {
      lines.push(`- ${item.name}${item.quantity > 1 ? ` x${item.quantity}` : ""}${item.equipped ? " (equipped)" : ""}`);
    }
    lines.push("");
  }
  if (draft.spellcasting?.spells?.length) {
    lines.push("## Spell Grid");
    for (const spell of draft.spellcasting.spells) {
      lines.push(`- **${spell.name}** (level ${spell.level})${spell.summary ? `: ${spell.summary}` : ""}`);
    }
    lines.push("");
  }
  if (draft.personality?.backstory || draft.personality?.traits?.length) {
    lines.push("## Persona Log");
    if (draft.personality.traits?.length) lines.push(`**Traits:** ${draft.personality.traits.join("; ")}`);
    if (draft.personality.ideals?.length) lines.push(`**Ideals:** ${draft.personality.ideals.join("; ")}`);
    if (draft.personality.bonds?.length) lines.push(`**Bonds:** ${draft.personality.bonds.join("; ")}`);
    if (draft.personality.flaws?.length) lines.push(`**Flaws:** ${draft.personality.flaws.join("; ")}`);
    if (draft.personality.backstory) lines.push(`\n${draft.personality.backstory}`);
    lines.push("");
  }
  if (draft.notes) {
    lines.push("## Field Notes");
    lines.push(draft.notes);
    lines.push("");
  }
  lines.push("---");
  lines.push("*Fictional tabletop character dossier. Not an official rules reference.*");
  return lines.join("\n");
}
