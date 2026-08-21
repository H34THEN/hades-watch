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
      <XenobiologyShell backHref={XENOBIOME_FORGE_ROUTE} backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="NEW FIELD RECORD"
          subtitle="Private field record editor"
          intro="Save private specimen, biome, planet, ecosystem, or lineage notes to your account. Specimen fingerprint sealing and Compendium publishing arrive in later phases."
        />
        <XenobiologyRecordCreateForm />
      </XenobiologyShell>
    </PageShell>
  );
}
