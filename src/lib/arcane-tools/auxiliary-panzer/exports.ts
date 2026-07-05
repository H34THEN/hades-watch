import type {
  AuxiliaryPanzerCharacterDraft,
  AuxiliaryPanzerExportOptions,
} from "@/lib/arcane-tools/auxiliary-panzer/types";
import { AP_EXPORT_SCHEMA } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { formatModifier, getAbilityModifier } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { AP_ABILITY_KEYS, AP_ABILITY_LABELS } from "@/lib/arcane-tools/auxiliary-panzer/types";

const LICENSE_NOTE =
  "Seed content summaries are original reference labels. User-entered content is the responsibility of the dossier owner.";

function buildCharacterPayload(
  draft: AuxiliaryPanzerCharacterDraft,
  options: AuxiliaryPanzerExportOptions,
) {
  const character: Record<string, unknown> = { ...draft };

  if (!options.includePrivateNotes) {
    delete character.notes;
    delete character.sessionNotesJson;
  } else if (!options.includeSessionNotes) {
    delete character.sessionNotesJson;
  }

  if (!options.includeAvatarMetadata) {
    delete character.avatar;
  }

  if (!options.includePlayTrackers) {
    delete character.playStateJson;
    if (character.spellcasting && typeof character.spellcasting === "object") {
      const sc = { ...(character.spellcasting as object) } as Record<string, unknown>;
      if (Array.isArray(sc.spellSlots)) {
        sc.spellSlots = (sc.spellSlots as { level: number; max: number; used: number }[]).map(
          (s) => ({ ...s, used: 0 }),
        );
      }
      character.spellcasting = sc;
    }
  }

  if (!options.includeArchivedFields && draft.buildStatus === "archived") {
    character.buildStatus = "draft";
  }

  return character;
}

export function exportCharacterJson(
  draft: AuxiliaryPanzerCharacterDraft,
  options: AuxiliaryPanzerExportOptions = {},
): string {
  const opts: AuxiliaryPanzerExportOptions = {
    includePlayTrackers: options.includePlayTrackers ?? true,
    includePrivateNotes: options.includePrivateNotes ?? false,
    includeAvatarMetadata: options.includeAvatarMetadata ?? false,
    includeSessionNotes: options.includeSessionNotes ?? options.includePrivateNotes ?? false,
    includeArchivedFields: options.includeArchivedFields ?? true,
  };

  const payload = {
    schemaVersion: AP_EXPORT_SCHEMA,
    exportedAt: new Date().toISOString(),
    license: LICENSE_NOTE,
    exportOptions: opts,
    character: buildCharacterPayload(draft, opts),
    seedReferences: {
      speciesId: draft.speciesId,
      speciesName: draft.speciesName,
      classId: draft.classId,
      className: draft.className,
      backgroundId: draft.backgroundId,
      backgroundName: draft.backgroundName,
    },
    trackers: opts.includePlayTrackers
      ? {
          playState: draft.playStateJson ?? {},
          spellSlotUsage: draft.spellcasting?.spellSlots ?? [],
          featureUses: collectFeatureUses(draft),
        }
      : undefined,
    abilityRollLog: draft.abilityRollLogJson,
    levelHistory: draft.levelHistoryJson,
    theme: draft.themeJson,
    overlay: draft.hadesWatchOverlay,
  };

  return JSON.stringify(payload, null, 2);
}

function collectFeatureUses(draft: AuxiliaryPanzerCharacterDraft) {
  const groups = [
    ["class", draft.classFeatures],
    ["species", draft.speciesTraits],
    ["background", draft.backgroundFeatures],
    ["feat", draft.feats],
    ["custom", draft.customFeaturesJson],
  ] as const;

  return groups.flatMap(([source, list]) =>
    (list ?? [])
      .filter((f) => f.uses?.max != null)
      .map((f) => ({
        id: f.id,
        name: f.name,
        source,
        current: f.uses?.current,
        max: f.uses?.max,
        resetOn: f.uses?.resetOn,
      })),
  );
}

export function exportCharacterMarkdown(
  draft: AuxiliaryPanzerCharacterDraft,
  options: AuxiliaryPanzerExportOptions = {},
): string {
  const opts: AuxiliaryPanzerExportOptions = {
    includePlayTrackers: options.includePlayTrackers ?? true,
    includePrivateNotes: options.includePrivateNotes ?? false,
    includeAvatarMetadata: options.includeAvatarMetadata ?? false,
    includeSessionNotes: options.includeSessionNotes ?? options.includePrivateNotes ?? false,
  };

  const lines: string[] = [];
  lines.push(`# ${draft.characterName || "Character Dossier"}`);
  lines.push("");
  lines.push(`> AUXILIARY PANZER export · ${new Date().toLocaleDateString()} · ${AP_EXPORT_SCHEMA}`);
  lines.push("");
  lines.push("## Identity");
  lines.push(`| Field | Value |`);
  lines.push(`|---|---|`);
  lines.push(`| Species | ${draft.speciesName ?? "—"} |`);
  lines.push(`| Class | ${draft.className ?? "—"}${draft.subclassName ? ` (${draft.subclassName})` : ""} |`);
  lines.push(`| Background | ${draft.backgroundName ?? "—"} |`);
  lines.push(`| Level | ${draft.level ?? 1} |`);
  if (draft.alignment) lines.push(`| Alignment | ${draft.alignment} |`);
  if (draft.pronouns) lines.push(`| Pronouns | ${draft.pronouns} |`);
  lines.push("");

  lines.push("## Vital Systems");
  lines.push(`| Stat | Value |`);
  lines.push(`|---|---|`);
  lines.push(`| AC | ${draft.armorClass ?? "—"} |`);
  const temp = draft.temporaryHitPoints ? ` (+${draft.temporaryHitPoints} temp)` : "";
  lines.push(`| HP | ${draft.currentHitPoints ?? "—"} / ${draft.maxHitPoints ?? "—"}${temp} |`);
  lines.push(`| Initiative | ${draft.initiative ?? "—"} |`);
  lines.push(`| Speed | ${draft.speed ?? "—"} ft |`);
  lines.push(`| Proficiency | +${draft.proficiencyBonus ?? 2} |`);
  if (draft.hitDice) lines.push(`| Hit Dice | ${draft.hitDice} |`);
  lines.push("");

  lines.push("## Ability Core");
  lines.push("| Ability | Score | Mod |");
  lines.push("|---|---:|---:|");
  for (const key of AP_ABILITY_KEYS) {
    const score = draft.abilityScores?.[key] ?? 10;
    lines.push(`| ${AP_ABILITY_LABELS[key]} | ${score} | ${formatModifier(getAbilityModifier(score))} |`);
  }
  lines.push("");

  if (draft.savingThrowProficiencies?.length) {
    lines.push("## Save Lattice");
    lines.push(draft.savingThrowProficiencies.map((s) => `- ${s}`).join("\n"));
    lines.push("");
  }

  if (draft.skillProficiencies?.length) {
    lines.push("## Skill Matrix");
    lines.push(draft.skillProficiencies.map((s) => `- ${s}`).join("\n"));
    lines.push("");
  }

  if (draft.attacks?.length) {
    lines.push("## Attack Console");
    lines.push("| Attack | Bonus | Damage |");
    lines.push("|---|---|---|");
    for (const atk of draft.attacks) {
      lines.push(
        `| ${atk.name} | ${atk.attackBonus != null ? `+${atk.attackBonus}` : "—"} | ${atk.damage ?? "—"} |`,
      );
    }
    lines.push("");
  }

  if (opts.includePlayTrackers && draft.spellcasting?.spellSlots?.length) {
    lines.push("## Spell Slots");
    lines.push("| Level | Used | Max |");
    lines.push("|---:|---:|---:|");
    for (const slot of draft.spellcasting.spellSlots) {
      lines.push(`| ${slot.level} | ${slot.used} | ${slot.max} |`);
    }
    lines.push("");
  }

  if (draft.spellcasting?.spells?.length) {
    lines.push("## Spell Grid");
    for (const spell of draft.spellcasting.spells) {
      const flags = [
        spell.prepared ? "prepared" : null,
        spell.concentration ? "concentration" : null,
        spell.ritual ? "ritual" : null,
      ]
        .filter(Boolean)
        .join(", ");
      lines.push(
        `- **${spell.name}** (Lv ${spell.level})${flags ? ` · ${flags}` : ""}${spell.summary ? `: ${spell.summary}` : ""}`,
      );
    }
    lines.push("");
  }

  const features = [
    ...(draft.classFeatures ?? []),
    ...(draft.speciesTraits ?? []),
    ...(draft.backgroundFeatures ?? []),
    ...(draft.feats ?? []),
    ...(draft.customFeaturesJson ?? []),
  ];
  if (features.length) {
    lines.push("## Trait Archive");
    for (const f of features) {
      const uses =
        opts.includePlayTrackers && f.uses?.max != null
          ? ` · Uses ${f.uses.current ?? f.uses.max}/${f.uses.max}`
          : "";
      lines.push(`- **${f.name}** (${f.source})${uses}${f.summary ? `: ${f.summary}` : ""}`);
    }
    lines.push("");
  }

  if (draft.equipment?.length) {
    lines.push("## Loadout Bay");
    for (const item of draft.equipment) {
      lines.push(
        `- ${item.name}${item.quantity > 1 ? ` x${item.quantity}` : ""}${item.equipped ? " (equipped)" : ""}`,
      );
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

  if (opts.includePrivateNotes && draft.notes) {
    lines.push("## Field Notes");
    lines.push(draft.notes);
    lines.push("");
  }

  if (opts.includeSessionNotes && draft.sessionNotesJson?.length) {
    lines.push("## Session Log");
    for (const note of draft.sessionNotesJson) {
      lines.push(`### ${note.title || "Session note"} · ${new Date(note.createdAt).toLocaleDateString()}`);
      lines.push(note.body);
      if (note.tags?.length) lines.push(`*Tags: ${note.tags.join(", ")}*`);
      lines.push("");
    }
  }

  if (opts.includeAvatarMetadata && draft.avatar) {
    lines.push("## Avatar Metadata");
    if (draft.avatar.portraitUrl) lines.push(`- Portrait: ${draft.avatar.portraitUrl}`);
    if (draft.avatar.altText) lines.push(`- Alt text: ${draft.avatar.altText}`);
    lines.push("");
  }

  lines.push("---");
  lines.push("*Fictional tabletop character dossier. Not an official rules reference.*");
  lines.push(`*${LICENSE_NOTE}*`);
  return lines.join("\n");
}
