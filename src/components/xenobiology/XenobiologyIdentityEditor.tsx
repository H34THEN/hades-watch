"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { Label } from "@/components/ui/label";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  sealXenobiologyIdentityFormAction,
  type ActionResult,
} from "@/lib/actions/xenobiology";
import { identityPayloadToEditorDefaults } from "@/lib/xenobiology/identity-editor-schema";
import { entityTypeFromPrisma } from "@/lib/xenobiology/enums";
import type { XenobiologyRecord } from "@/generated/prisma/client";

/** Native control classes (same visual as ui/Input) without Base UI Field.Control. */
const fieldControlClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30";

function SealButton({ locked }: { locked: boolean }) {
  const { pending } = useFormStatus();
  return (
    <CommandButton type="submit" disabled={pending || locked}>
      {pending ? "Sealing…" : locked ? "Identity Locked" : "Seal Identity"}
    </CommandButton>
  );
}

function Field({
  id,
  label,
  defaultValue,
  required,
  hint,
  remountKey,
}: {
  id: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
  hint?: string;
  remountKey: string;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="font-mono text-xs uppercase">
        {label}
      </Label>
      <input
        key={`${id}:${remountKey}`}
        id={id}
        name={id}
        defaultValue={defaultValue ?? ""}
        required={required}
        aria-describedby={hintId}
        className={fieldControlClassName}
      />
      {hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function TraitField({ defaultValue, remountKey }: { defaultValue?: string; remountKey: string }) {
  return (
    <Field
      id="traits"
      label="Stable Trait IDs"
      defaultValue={defaultValue}
      remountKey={remountKey}
      hint="Comma-separated machine identifiers (e.g. bioluminescent, segmented_exoskeleton)."
    />
  );
}

export function XenobiologyIdentityEditor({ record }: { record: XenobiologyRecord }) {
  const entityType = entityTypeFromPrisma(record.entityType);
  const defaults = identityPayloadToEditorDefaults(
    entityType,
    (record.identityPayload as Record<string, unknown> | null) ?? null,
  );
  const boundSeal = sealXenobiologyIdentityFormAction.bind(null, record.id);
  const [state, formAction] = useActionState<
    ActionResult<{ displayFingerprint: string; fullFingerprint: string }> | null,
    FormData
  >(boundSeal, null);

  const sealed = Boolean(record.fullFingerprint);
  const locked = record.identityLocked;
  /** Remount uncontrolled fields when server identity state changes (avoids FieldControl defaultValue warnings). */
  const remountKey = `${record.fullFingerprint ?? "unsealed"}:${record.identityLocked ? "locked" : "open"}`;

  return (
    <section className={`${styles.panel} space-y-4`}>
      <div>
        <p className={styles.sectionLabel}>Identity</p>
        <h2 className={styles.sectionTitle}>Structured identity</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Define stable machine identifiers for this specimen. Labels and working titles are never hashed.
          Sealing commits deterministic provenance for this record — registration and publication remain
          separate steps afterward.
        </p>
        {!sealed && !locked ? (
          <p className={styles.privacyCallout}>
            Unsealed record: you can still revise identity-defining fields. Once sealed and later registered
            into the Compendium, identity locks.
          </p>
        ) : null}
      </div>

      {sealed ? (
        <SystemAlert
          variant="success"
          title="Identity sealed"
          message={`${record.displayFingerprint} — This code is a shortened display identifier. The full SHA-256 fingerprint remains the authoritative identity.`}
        />
      ) : null}

      {locked ? (
        <SystemAlert
          variant="warning"
          title="Identity locked"
          message="This record has been registered in the Compendium. Identity-defining fields cannot be changed."
        />
      ) : null}

      <form action={formAction} className="space-y-4">
        {entityType === "fauna" ? (
          <>
            <Field id="entityKey" label="Species Key" defaultValue={defaults.entityKey} required remountKey={remountKey} />
            <Field id="bodyPlan" label="Body Plan Marker" defaultValue={defaults.bodyPlan} required remountKey={remountKey} />
            <Field id="metabolism" label="Metabolism Marker" defaultValue={defaults.metabolism} required remountKey={remountKey} />
            <TraitField defaultValue={defaults.traits} remountKey={remountKey} />
            <Field
              id="habitatMarkers"
              label="Habitat Markers"
              defaultValue={defaults.habitatMarkers}
              remountKey={remountKey}
              hint="Comma-separated habitat marker IDs."
            />
          </>
        ) : null}

        {entityType === "flora" ? (
          <>
            <Field id="entityKey" label="Species Key" defaultValue={defaults.entityKey} required remountKey={remountKey} />
            <Field
              id="primaryProduction"
              label="Energy Source Marker"
              defaultValue={defaults.primaryProduction}
              required
              remountKey={remountKey}
            />
            <Field id="morphology" label="Morphology Marker" defaultValue={defaults.morphology} remountKey={remountKey} />
            <Field id="substrate" label="Substrate Marker" defaultValue={defaults.substrate} remountKey={remountKey} />
            <TraitField defaultValue={defaults.traits} remountKey={remountKey} />
          </>
        ) : null}

        {entityType === "biome" ? (
          <>
            <Field id="entityKey" label="Biome Key" defaultValue={defaults.entityKey} required remountKey={remountKey} />
            <Field id="atmosphere" label="Atmosphere Marker" defaultValue={defaults.atmosphere} remountKey={remountKey} />
            <Field id="energyFlow" label="Energy Flow Marker" defaultValue={defaults.energyFlow} remountKey={remountKey} />
            <Field id="substrate" label="Substrate Marker" defaultValue={defaults.substrate} remountKey={remountKey} />
            <Field
              id="habitatMarkers"
              label="Environmental Markers"
              defaultValue={defaults.habitatMarkers}
              remountKey={remountKey}
              hint="Comma-separated environmental marker IDs."
            />
          </>
        ) : null}

        {entityType === "planet" ? (
          <>
            <Field id="worldKey" label="World Key" defaultValue={defaults.worldKey} required remountKey={remountKey} />
            <Field id="atmosphere" label="Atmosphere Marker" defaultValue={defaults.atmosphere} required remountKey={remountKey} />
            <Field id="starClass" label="Star Class Marker" defaultValue={defaults.starClass} remountKey={remountKey} />
            <Field id="geology" label="Geology Marker" defaultValue={defaults.geology} remountKey={remountKey} />
            <Field id="biosphere" label="Biosphere Marker" defaultValue={defaults.biosphere} remountKey={remountKey} />
          </>
        ) : null}

        {entityType === "ecosystem" ? (
          <>
            <Field id="entityKey" label="Ecosystem Key" defaultValue={defaults.entityKey} required remountKey={remountKey} />
            <Field
              id="environmentKey"
              label="Environment Identity"
              defaultValue={defaults.environmentKey}
              required
              remountKey={remountKey}
            />
            <Field id="producers" label="Producer Set" defaultValue={defaults.producers} remountKey={remountKey} hint="Comma-separated producer IDs." />
            <Field id="links" label="Ecological Links" defaultValue={defaults.links} remountKey={remountKey} hint="Comma-separated link IDs." />
            <Field
              id="interactionMarkers"
              label="Interaction Markers"
              defaultValue={defaults.interactionMarkers}
              remountKey={remountKey}
              hint="Comma-separated interaction marker IDs."
            />
          </>
        ) : null}

        {entityType === "clade" ? (
          <>
            <Field id="cladeKey" label="Clade Key" defaultValue={defaults.cladeKey} required remountKey={remountKey} />
            <Field
              id="lineage"
              label="Lineage Sequence"
              defaultValue={defaults.lineage}
              required
              remountKey={remountKey}
              hint="Comma-separated ordered lineage reference IDs."
            />
            <TraitField defaultValue={defaults.traits} remountKey={remountKey} />
          </>
        ) : null}

        {!locked ? (
          <p className="text-xs text-muted-foreground">
            Re-sealing before Compendium registration may change the fingerprint if identity-defining fields change.
          </p>
        ) : null}

        {state && !state.ok ? (
          <SystemAlert variant="error" title="Seal failed" message={state.error} />
        ) : null}
        {state?.ok && state.data ? (
          <SystemAlert
            variant="success"
            title="Identity sealed"
            message={`${state.data.displayFingerprint} — full fingerprint stored authoritatively on server.`}
          />
        ) : null}

        <SealButton locked={locked} />
      </form>
    </section>
  );
}
