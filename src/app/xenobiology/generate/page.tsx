import { PageShell } from "@/components/layout/PageShell";
import { XenobiologySynthesisWorkbench } from "@/components/xenobiology/XenobiologySynthesisWorkbench";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { requireApprovedAuth } from "@/lib/auth/session";

export const metadata = {
  title: "Xenobiology Synthesis Engine",
  description: "Procedural biosphere laboratory — deterministic xenobiology generation.",
  robots: { index: false, follow: false },
};

export default async function XenobiologyGeneratePage() {
  await requireApprovedAuth();

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref="/xenobiology" backLabel="Workshop" currentPath="/xenobiology/generate">
        <XenobiologyHeader
          eyebrow="Xenobiology // Synthesis"
          title="Synthesis Engine"
          subtitle="Deterministic workshop laboratory"
          intro="Choose what to synthesize, optionally set conditions, then review. Saving creates a private field record — not a Compendium entry."
        />
        <XenobiologySynthesisWorkbench />
      </XenobiologyShell>
    </PageShell>
  );
}
