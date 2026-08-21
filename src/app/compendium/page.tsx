import { PageShell } from "@/components/layout/PageShell";
import { CompendiumLanding } from "@/components/xenobiology/CompendiumLanding";

export const metadata = {
  title: "Xenobiology Compendium | Hades Watch",
  description:
    "The Hades Watch Xenobiology Compendium — public archive of registered worlds, organisms, ecosystems, and evolutionary histories.",
};

export default function CompendiumPage() {
  return (
    <PageShell variant="wide">
      <CompendiumLanding />
    </PageShell>
  );
}
