import { randomUUID } from "crypto";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { XenobiologyPublishReview } from "@/components/xenobiology/XenobiologyPublishReview";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getActivePublicationForRecord, getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import { XENOBIOME_FORGE_EYEBROW } from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Prepare for Compendium",
  robots: { index: false, follow: false },
};

export default async function XenobiologyPublishPage({
  params,
}: {
  params: Promise<{ recordId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { recordId } = await params;
  const record = await getMyXenobiologyRecord(user.id, recordId);
  if (!record) notFound();

  const activePublication = await getActivePublicationForRecord(record.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref={`/xenobiology/record/${record.id}`} backLabel="Field Record">
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="PREPARE FOR COMPENDIUM"
          subtitle="Review public and private boundaries before publication"
        />
        <XenobiologyPublishReview
          record={record}
          activePublication={activePublication}
          idempotencyKey={randomUUID()}
        />
      </XenobiologyShell>
    </PageShell>
  );
}
