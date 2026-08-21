import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { XenobiologyRecordList } from "@/components/xenobiology/XenobiologyRecordList";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listMyXenobiologyRecords } from "@/lib/xenobiology/queries";
import {
  XENOBIOME_FORGE_EYEBROW,
  XENOBIOME_FORGE_ROUTE,
} from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Field Records",
  description: "Private Xenobiology field records associated with your Hades Watch account.",
  robots: { index: false, follow: false },
};

export default async function XenobiologyMyRecordsPage() {
  const user = await requireApprovedAuth();
  const records = await listMyXenobiologyRecords(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref={XENOBIOME_FORGE_ROUTE} backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="MY FIELD RECORDS"
          subtitle="Owner-scoped private archive"
          intro="Private and unlisted Xenobiology records associated with your Hades Watch account."
        />
        <div className={`${styles.ctaRow} mb-6`}>
          <Link href="/xenobiology/new">
            <CommandButton>Create a Field Record</CommandButton>
          </Link>
        </div>
        <XenobiologyRecordList records={records} />
      </XenobiologyShell>
    </PageShell>
  );
}
