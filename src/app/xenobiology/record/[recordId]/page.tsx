import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { XenobiologyRecordDetailForm } from "@/components/xenobiology/XenobiologyRecordDetailForm";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getActivePublicationForRecord, getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import {
  XENOBIOME_FORGE_EYEBROW,
} from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Field Record",
  robots: { index: false, follow: false },
};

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

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref="/xenobiology/my-records" backLabel="My Field Records">
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title={record.title.toUpperCase()}
          subtitle="Private field record"
        />
        <XenobiologyRecordDetailForm record={record} hasActivePublication={Boolean(activePublication)} />
      </XenobiologyShell>
    </PageShell>
  );
}
