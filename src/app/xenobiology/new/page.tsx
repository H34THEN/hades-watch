import { PageShell } from "@/components/layout/PageShell";
import { XenobiologyRecordCreateForm } from "@/components/xenobiology/XenobiologyRecordCreateForm";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  XENOBIOME_FORGE_EYEBROW,
  XENOBIOME_FORGE_ROUTE,
} from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "New Field Record",
  description: "Create a private Xenobiology field record in Xenobiome Forge.",
  robots: { index: false, follow: false },
};

export default async function XenobiologyNewRecordPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell
        backHref={XENOBIOME_FORGE_ROUTE}
        backLabel="Workshop"
        currentPath="/xenobiology/new"
      >
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="NEW FIELD RECORD"
          subtitle="Blank private workshop record"
          intro="Start a private field record without synthesis. Prefer the Synthesis Engine when you want a deterministic specimen dossier. Sealing and publication remain separate actions."
        />
        <XenobiologyRecordCreateForm />
      </XenobiologyShell>
    </PageShell>
  );
}
