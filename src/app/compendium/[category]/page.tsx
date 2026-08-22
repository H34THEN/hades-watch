import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CompendiumCategoryPage } from "@/components/xenobiology/CompendiumCategoryPage";
import { getCategoryByRouteSegment } from "@/lib/xenobiology/catalog";

export async function generateStaticParams() {
  return [
    { category: "fauna" },
    { category: "flora" },
    { category: "biomes" },
    { category: "planets" },
    { category: "ecosystems" },
    { category: "clades" },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: segment } = await params;
  const category = getCategoryByRouteSegment(segment);
  if (!category) return { title: "Compendium" };
  return {
    title: `${category.label} | Xenobiology Compendium`,
    description: category.description,
  };
}

export default async function CompendiumCategoryRoutePage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string; naming?: string; cursor?: string }>;
}) {
  const { category: segment } = await params;
  const query = await searchParams;
  const category = getCategoryByRouteSegment(segment);
  if (!category) notFound();

  return (
    <PageShell variant="wide">
      <CompendiumCategoryPage
        category={category}
        q={query.q ?? ""}
        naming={query.naming ?? "all"}
        cursor={query.cursor}
      />
    </PageShell>
  );
}
