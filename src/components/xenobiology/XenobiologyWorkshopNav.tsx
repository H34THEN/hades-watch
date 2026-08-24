import Link from "next/link";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { XENOBIOLOGY_COMPENDIUM_ROUTE, XENOBIOME_FORGE_ROUTE } from "@/lib/xenobiology/constants";

const LINKS = [
  { href: XENOBIOME_FORGE_ROUTE, label: "Workshop" },
  { href: "/xenobiology/generate", label: "Create" },
  { href: "/xenobiology/my-records", label: "Private Records" },
  { href: XENOBIOLOGY_COMPENDIUM_ROUTE, label: "Compendium" },
  { href: "/xenobiology/companion", label: "Field Uplink" },
] as const;

export function XenobiologyWorkshopNav({ currentPath }: { currentPath?: string }) {
  return (
    <nav className={styles.workshopNav} aria-label="Xenobiology workshop">
      <ul className={styles.workshopNavList}>
        {LINKS.map((link) => {
          const active =
            currentPath === link.href ||
            (link.href !== XENOBIOME_FORGE_ROUTE && currentPath?.startsWith(link.href));
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={active ? styles.workshopNavLinkActive : styles.workshopNavLink}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
