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
      <XenobiologyShell
        backHref={XENOBIOME_FORGE_ROUTE}
        backLabel="Workshop"
        currentPath="/xenobiology/my-records"
      >
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="PRIVATE FIELD RECORDS"
          subtitle="Continue workshop work"
          intro="Reopen, edit, and save. Identity sealing and Compendium publication stay separate from ordinary edits."
        />
        <div className={`${styles.ctaRow} mb-6`}>
          <Link href="/xenobiology/generate">
            <CommandButton>Start synthesis</CommandButton>
          </Link>
          <Link href="/xenobiology/new">
            <CommandButton>Blank field record</CommandButton>
          </Link>
        </div>
        <XenobiologyRecordList records={records} />
      </XenobiologyShell>
    </PageShell>
  );
}
