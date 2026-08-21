import Link from "next/link";
import { Microscope, Leaf, Mountain, Globe, Network, GitBranch, type LucideIcon } from "lucide-react";
import styles from "@/components/xenobiology/xenobiology.module.css";
import type { XenobiologyCategoryDefinition } from "@/lib/xenobiology/types";

const ICONS: Record<string, LucideIcon> = {
  microscope: Microscope,
  leaf: Leaf,
  mountain: Mountain,
  globe: Globe,
  network: Network,
  "git-branch": GitBranch,
};

export function CompendiumCategoryCard({ category }: { category: XenobiologyCategoryDefinition }) {
  const Icon = ICONS[category.icon] ?? Microscope;
  return (
    <Link href={category.route} className="block no-underline">
      <article className={`${styles.panel} h-full transition-colors hover:border-primary/40`}>
        <div className="flex items-start gap-3">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 className={styles.cardTitle}>{category.label}</h2>
            <p className={styles.cardCopy}>{category.description}</p>
          </div>
        </div>
      </article>
    </Link>
  );
}
