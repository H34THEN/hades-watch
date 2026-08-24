import Link from "next/link";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { XENOBIology_CATEGORIES } from "@/lib/xenobiology/catalog";
import type { CompendiumNamingFilter } from "@/lib/xenobiology/compendium/queries";
import { XENOBIOLOGY_COMPENDIUM_ROUTE } from "@/lib/xenobiology/constants";

export function CompendiumBrowseControls({
  q = "",
  naming = "all",
  entityType,
  actionPath = XENOBIOLOGY_COMPENDIUM_ROUTE,
}: {
  q?: string;
  naming?: CompendiumNamingFilter;
  entityType?: string;
  actionPath?: string;
}) {
  return (
    <form className={`${styles.panel} space-y-4`} method="get" action={actionPath} role="search">
      <div>
        <p className={styles.sectionLabel}>Browse archive</p>
        <h2 className={styles.sectionTitle}>Search &amp; filter</h2>
        <p className={styles.cardCopy}>
          Search public titles, summaries, canonical names, and fingerprint fragments. Private notes are never
          indexed.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="flex flex-col gap-1 text-sm">
          <span className={styles.sectionLabel}>Search</span>
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Name, summary, fingerprint…"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
            aria-label="Search public discoveries"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className={styles.sectionLabel}>Naming</span>
          <select
            name="naming"
            defaultValue={naming}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
            aria-label="Filter by naming state"
          >
            <option value="all">All</option>
            <option value="named">Canonical</option>
            <option value="unnamed">Unnamed</option>
            <option value="pending">Naming pending</option>
          </select>
        </label>
        <div className="flex items-end">
          <button type="submit" className={styles.browseSubmit}>
            Apply
          </button>
        </div>
      </div>
      <nav aria-label="Compendium classifications">
        <ul className={styles.workshopNavList}>
          <li>
            <Link
              href={XENOBIOLOGY_COMPENDIUM_ROUTE}
              className={!entityType ? styles.workshopNavLinkActive : styles.workshopNavLink}
            >
              All
            </Link>
          </li>
          {XENOBIology_CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link
                href={category.route}
                className={
                  entityType === category.slug ? styles.workshopNavLinkActive : styles.workshopNavLink
                }
              >
                {category.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </form>
  );
}
