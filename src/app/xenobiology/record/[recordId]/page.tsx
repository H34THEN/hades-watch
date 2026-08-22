import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyFieldRecordDossier } from "@/components/xenobiology/XenobiologyFieldRecordDossier";
import {
  XenobiologyRecordStateRail,
  buildRecordStateChips,
} from "@/components/xenobiology/XenobiologyRecordStateRail";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { XenobiologyRecordDetailForm } from "@/components/xenobiology/XenobiologyRecordDetailForm";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { visibilityFromPrisma } from "@/lib/xenobiology/enums";
import { getActivePublicationForRecord, getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import { prisma } from "@/lib/prisma";
import { XENOBIOME_FORGE_EYEBROW } from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Field Record",
  robots: { index: false, follow: false },
};

function assistanceFromProvenance(provenance: unknown): boolean {
  if (!provenance) return false;
  const raw = JSON.stringify(provenance).toLowerCase();
  return raw.includes("eidolon") || raw.includes("eid0lon") || raw.includes("assistance");
}

export default async function XenobiologyRecordPage({
  params,
}: {
  params: Promise<{ recordId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { recordId } = await params;
  const record = await getMyXenobiologyRecord(user.id, recordId);
  if (!record) notFound();
  const activePublication = await getActivePublicationForRecord(record.id);
  const registry = record.registryEntryId
    ? await prisma.xenobiologyRegistryEntry.findUnique({
        where: { id: record.registryEntryId },
        select: {
          id: true,
          canonicalCommonName: true,
          canonicalScientificName: true,
        },
      })
    : null;

  const hasCanonicalName = Boolean(
    registry?.canonicalCommonName || registry?.canonicalScientificName,
  );
  const chips = buildRecordStateChips({
    visibility: visibilityFromPrisma(record.visibility),
    identitySealed: Boolean(record.fullFingerprint),
    identityLocked: record.identityLocked,
    hasPublication: Boolean(activePublication),
    hasCanonicalName,
    generatorVersion: record.generatorVersion,
    hasEidolonAssistance: assistanceFromProvenance(record.generationProvenance),
  });

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell
        backHref="/xenobiology/my-records"
        backLabel="Private Records"
        currentPath={`/xenobiology/record/${recordId}`}
      >
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title={record.title.toUpperCase()}
          subtitle={
            activePublication
              ? "Private field record with an active Compendium observation"
              : "Private field record — not published"
          }
          intro="Edit and save freely. Sealing identity and publication are separate, consequential actions."
        />

        <XenobiologyRecordStateRail chips={chips} caption="Record state" />

        <div className={`${styles.ctaRow} mb-6`}>
          {!record.fullFingerprint ? (
            <p className="text-sm text-muted-foreground">
              Identity is unsealed. Complete structured identity below when ready.
            </p>
          ) : !activePublication ? (
            <Link href={`/xenobiology/record/${record.id}/publish`}>
              <CommandButton>Review publication boundary</CommandButton>
            </Link>
          ) : (
            <Link href={`/compendium/specimen/${record.fullFingerprint}`}>
              <CommandButton>View in Compendium</CommandButton>
            </Link>
          )}
          {registry && !hasCanonicalName ? (
            <Link href={`/xenobiology/discovery/${registry.id}/name`}>
              <CommandButton>Propose canonical name</CommandButton>
            </Link>
          ) : null}
          <Link href="/arcane-tools/eidolon?agent=underwatch.xenobiologist.v2">
            <CommandButton>Consult EID0LON</CommandButton>
          </Link>
        </div>

        <div className="mb-6">
          <XenobiologyFieldRecordDossier record={record} />
        </div>

        <XenobiologyRecordDetailForm record={record} hasActivePublication={Boolean(activePublication)} />
      </XenobiologyShell>
    </PageShell>
  );
}
