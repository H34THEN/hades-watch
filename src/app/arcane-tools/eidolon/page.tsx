import { PageShell } from "@/components/layout/PageShell";
import { EidolonWorkbench } from "@/components/arcane-tools/eidolon/EidolonWorkbench";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = {
  title: "EID0LON",
  description: "Underwatch Synthetic Intelligence Terminal — agents, templates, and local model access.",
  robots: { index: false, follow: false },
};

export default async function EidolonPage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <EidolonWorkbench />
    </PageShell>
  );
}
