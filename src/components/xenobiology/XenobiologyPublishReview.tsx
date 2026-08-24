"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { Label } from "@/components/ui/label";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  registerXenobiologyDiscoveryFormAction,
  type ActionResult,
  type DiscoveryRegistrationResult,
} from "@/lib/actions/xenobiology";
import {
  discoverySourceFromPrisma,
  entityTypeFromPrisma,
  entityTypeLabel,
} from "@/lib/xenobiology/enums";
import type { XenobiologyPublication, XenobiologyRecord } from "@/generated/prisma/client";

function PublishButton({ disabled }: { disabled: boolean }) {
  return (
    <CommandButton type="submit" disabled={disabled}>
      Register &amp; Publish Signal
    </CommandButton>
  );
}

function resultTitle(status: DiscoveryRegistrationResult["status"]) {
  switch (status) {
    case "REGISTERED_BY_CALLER":
      return "FIRST SIGNAL REGISTERED";
    case "ALREADY_REGISTERED_BY_CALLER":
      return "SIGNAL ALREADY REGISTERED";
    case "ALREADY_REGISTERED_BY_OTHER":
      return "SIGNAL PREVIOUSLY REGISTERED";
    default:
      return status;
  }
}

function resultMessage(status: DiscoveryRegistrationResult["status"]) {
  switch (status) {
    case "REGISTERED_BY_CALLER":
      return "This identity was not previously present in the Compendium. Your account is recorded as its first discoverer.";
    case "ALREADY_REGISTERED_BY_CALLER":
      return "You previously registered this identity. No duplicate claim was created.";
    case "ALREADY_REGISTERED_BY_OTHER":
      return "This identity already exists in the Compendium. Your field record remains yours, and your public observation can still be attached to the existing registry identity.";
    default:
      return "";
  }
}

export function XenobiologyPublishReview({
  record,
  activePublication,
  idempotencyKey,
}: {
  record: XenobiologyRecord;
  activePublication: XenobiologyPublication | null;
  idempotencyKey: string;
}) {
  const entityType = entityTypeFromPrisma(record.entityType);
  const boundRegister = registerXenobiologyDiscoveryFormAction.bind(null, record.id);
  const [state, formAction] = useActionState<
    ActionResult<DiscoveryRegistrationResult> | null,
    FormData
  >(boundRegister, null);

  if (!record.fullFingerprint || !record.displayFingerprint) {
    return (
      <SystemAlert
        variant="warning"
        title="Identity not sealed"
        message="Seal the structured identity on the field record before preparing Compendium publication."
      />
    );
  }

  if (state?.ok && state.data) {
    const detailHref = `/compendium/specimen/${state.data.registryEntry.fingerprint}`;
    return (
      <section className={`${styles.panel} space-y-4`}>
        <SystemAlert
          variant={state.data.status === "ALREADY_REGISTERED_BY_OTHER" ? "warning" : "success"}
          title={resultTitle(state.data.status)}
          message={resultMessage(state.data.status)}
        />
        {state.data.claim.discoverer ? (
          <p className="text-sm">
            First discovered by{" "}
            {state.data.claim.discoverer.profileHref ? (
              <Link href={state.data.claim.discoverer.profileHref} className="underline">
                {state.data.claim.discoverer.displayName}
              </Link>
            ) : (
              state.data.claim.discoverer.displayName
            )}
          </p>
        ) : null}
        <p className={styles.cardCopy}>
          Your public observation is now in the Compendium. Private notes on the field record remain private.
        </p>
        <div className={`${styles.ctaRow} flex-wrap`}>
          <CommandButton href={detailHref}>View in Compendium</CommandButton>
          <CommandButton href={`/xenobiology/record/${record.id}`}>Continue research</CommandButton>
          <CommandButton href="/xenobiology">Return to workshop</CommandButton>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className={`${styles.panel} space-y-4`} aria-labelledby="stays-private-heading">
        <p className={styles.sectionLabel}>Remains private</p>
        <h2 id="stays-private-heading" className={styles.sectionTitle}>
          Owner workshop material
        </h2>
        <ul className="space-y-3 text-sm">
          <li>
            <span className={styles.sectionLabel}>Working Title</span>
            <p className="mt-1">{record.title}</p>
          </li>
          <li>
            <span className={styles.sectionLabel}>Private Field Notes</span>
            <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
              {record.fieldNotes || "No private notes recorded."}
            </p>
          </li>
        </ul>
        <p className="text-xs text-muted-foreground">
          Reliquary data and credentials are never accepted in Xenobiology field records.
        </p>
      </section>

      <section className={`${styles.panel} space-y-4`} aria-labelledby="will-be-public-heading">
        <p className={styles.sectionLabel}>Public</p>
        <h2 id="will-be-public-heading" className={styles.sectionTitle}>
          Enters the Compendium
        </h2>
        <dl className="grid gap-3 text-sm">
          <div>
            <dt className={styles.sectionLabel}>Entity Type</dt>
            <dd className="mt-1">{entityTypeLabel(entityType)}</dd>
          </div>
          <div>
            <dt className={styles.sectionLabel}>Display Fingerprint</dt>
            <dd className="mt-1 font-mono text-xs">{record.displayFingerprint}</dd>
          </div>
          <div>
            <dt className={styles.sectionLabel}>Discovery Source</dt>
            <dd className="mt-1 capitalize">
              {discoverySourceFromPrisma(record.discoverySource).replace("_", " ")}
            </dd>
          </div>
        </dl>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="idempotencyKey" value={idempotencyKey} readOnly />
          <div className="space-y-2">
            <Label htmlFor="publicTitle" className="font-mono text-xs uppercase">
              Public Title
            </Label>
            <input
              key={`publicTitle:${activePublication?.publicTitle ?? record.title}`}
              id="publicTitle"
              name="publicTitle"
              required
              maxLength={160}
              defaultValue={activePublication?.publicTitle ?? record.title}
              className="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Public title is descriptive presentation text and does not establish canonical naming rights.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="publicSummary" className="font-mono text-xs uppercase">
              Public Summary (optional)
            </Label>
            <textarea
              id="publicSummary"
              name="publicSummary"
              rows={4}
              maxLength={2000}
              defaultValue={activePublication?.publicSummary ?? ""}
              className="min-h-[96px] w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="publicFieldNote" className="font-mono text-xs uppercase">
              Selected Public Field Note (optional)
            </Label>
            <textarea
              id="publicFieldNote"
              name="publicFieldNote"
              rows={4}
              maxLength={5000}
              defaultValue={activePublication?.publicFieldNote ?? ""}
              className="min-h-[96px] w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="publicationConsent" className="mt-1" required />
            <span>
              I understand that publishing this record will make the selected information publicly visible in
              the Xenobiology Compendium.
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="attributionConsent" className="mt-1" required />
            <span>
              I understand that a first-discovery claim is public attribution, not ownership of the organism,
              concept, or underlying biological idea.
            </span>
          </label>

          {state && !state.ok ? (
            <SystemAlert variant="error" title="Publication failed" message={state.error} />
          ) : null}

          <PublishButton disabled={false} />
          <p className="text-xs text-muted-foreground">
            This action registers discovery (if needed) and publishes only the fields above. It is not a
            casual rename.
          </p>
        </form>
      </section>
    </div>
  );
}
