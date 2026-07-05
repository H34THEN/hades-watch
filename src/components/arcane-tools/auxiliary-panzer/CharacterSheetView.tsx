import styles from "@/components/arcane-tools/oracle.module.css";
import { CharacterQuickActions } from "@/components/arcane-tools/auxiliary-panzer/CharacterQuickActions";
import { AbilityCorePanel } from "@/components/arcane-tools/auxiliary-panzer/AbilityCorePanel";
import { SkillMatrixPanel } from "@/components/arcane-tools/auxiliary-panzer/SkillMatrixPanel";
import { LoadoutBayPanel } from "@/components/arcane-tools/auxiliary-panzer/LoadoutBayPanel";
import { SpellGridPanel } from "@/components/arcane-tools/auxiliary-panzer/SpellGridPanel";
import { PersonaLogPanel } from "@/components/arcane-tools/auxiliary-panzer/PersonaLogPanel";
import { AvatarForgePanel } from "@/components/arcane-tools/auxiliary-panzer/AvatarForgePanel";
import type { AuxiliaryPanzerCharacterDraft } from "@/lib/arcane-tools/auxiliary-panzer/types";
import { formatModifier, getAbilityModifier } from "@/lib/arcane-tools/auxiliary-panzer/calculations";
import { AP_ABILITY_KEYS, AP_ABILITY_LABELS } from "@/lib/arcane-tools/auxiliary-panzer/types";

export function CharacterSheetView({ draft }: { draft: AuxiliaryPanzerCharacterDraft }) {
  const status = draft.buildStatus ?? "draft";

  return (
    <div className="space-y-6">
      <header className={`${styles.panel} rounded-sm`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className={styles.actionLabel}>Character Dossier</p>
            <h1 className={styles.headerTitle}>{draft.characterName || "Unnamed Operative"}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {[draft.speciesName, draft.className, draft.backgroundName].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-2xl text-primary">Lv {draft.level ?? 1}</p>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{status}</p>
          </div>
        </div>

        <div className={`${styles.previewStrip} mt-4`}>
          {draft.alignment ? <span className={styles.previewChip}>{draft.alignment}</span> : null}
          {draft.pronouns ? <span className={styles.previewChip}>{draft.pronouns}</span> : null}
          {draft.subclassName ? <span className={styles.previewChip}>{draft.subclassName}</span> : null}
          {draft.hadesWatchOverlay?.enabled ? (
            <span className={styles.previewChip}>Overlay: {draft.hadesWatchOverlay.mode}</span>
          ) : null}
          {draft.themeJson?.themeSlug ? (
            <span className={styles.previewChip}>Theme: {draft.themeJson.themeSlug}</span>
          ) : null}
        </div>

        <div className="mt-4">
          <CharacterQuickActions
            characterId={draft.id!}
            isArchived={status === "archived"}
          />
        </div>
      </header>

      <section className={`${styles.panel} rounded-sm`}>
        <h2 className={styles.sectionLabel}>Vital Systems</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <VitalStat label="AC" value={draft.armorClass ?? "—"} />
          <VitalStat
            label="HP"
            value={
              draft.currentHitPoints != null && draft.maxHitPoints != null
                ? `${draft.currentHitPoints} / ${draft.maxHitPoints}`
                : "—"
            }
          />
          <VitalStat label="Speed" value={draft.speed != null ? `${draft.speed} ft` : "—"} />
          <VitalStat label="Proficiency" value={`+${draft.proficiencyBonus ?? 2}`} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {AP_ABILITY_KEYS.map((key) => {
            const score = draft.abilityScores?.[key] ?? 10;
            return (
              <div key={key} className="border border-border p-2 text-center">
                <p className="text-xs text-muted-foreground">{AP_ABILITY_LABELS[key]}</p>
                <p className="font-mono text-lg">{score}</p>
                <p className="font-mono text-sm text-primary">{formatModifier(getAbilityModifier(score))}</p>
              </div>
            );
          })}
        </div>
      </section>

      <AvatarForgePanel draft={draft} readOnly />
      <AbilityCorePanel draft={draft} readOnly />
      <SkillMatrixPanel draft={draft} readOnly />
      <LoadoutBayPanel draft={draft} readOnly />
      <SpellGridPanel draft={draft} readOnly />
      <PersonaLogPanel draft={draft} readOnly />

      {draft.notes ? (
        <section className={`${styles.panel} rounded-sm`}>
          <h2 className={styles.sectionLabel}>Session Notes</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm">{draft.notes}</p>
        </section>
      ) : null}
    </div>
  );
}

function VitalStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-border p-3">
      <p className={styles.sectionLabel}>{label}</p>
      <p className="font-mono text-xl">{value}</p>
    </div>
  );
}
