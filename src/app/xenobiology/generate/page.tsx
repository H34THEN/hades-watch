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
      <XenobiologyShell backHref="/xenobiology" backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow="Xenobiology // Synthesis"
          title="Xenobiology Synthesis Engine"
          subtitle="Procedural Biosphere Laboratory"
          intro="Generate reproducible worlds, biomes, organisms, ecosystems, and evolutionary branches from deterministic field recipes. Results remain private until you explicitly save and publish through the field-record workflow."
        />
        <XenobiologySynthesisWorkbench />
      </XenobiologyShell>
    </PageShell>
  );
}
