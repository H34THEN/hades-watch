import { PageShell } from "@/components/layout/PageShell";
import { CompendiumLanding } from "@/components/xenobiology/CompendiumLanding";

export const metadata = {
  title: "Xenobiology Compendium | Hades Watch",
  description:
    "The Hades Watch Xenobiology Compendium — public archive of registered worlds, organisms, ecosystems, and evolutionary histories.",
};

export default async function CompendiumPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; naming?: string }>;
}) {
  const params = await searchParams;
  return (
    <PageShell variant="wide">
      <CompendiumLanding q={params.q ?? ""} naming={params.naming ?? "all"} />
    </PageShell>
  );
}
