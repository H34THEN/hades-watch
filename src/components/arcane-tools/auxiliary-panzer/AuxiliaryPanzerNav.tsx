"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/arcane-tools/auxiliary-panzer", label: "Home", exact: true },
  { href: "/arcane-tools/auxiliary-panzer/builder", label: "Builder" },
  { href: "/arcane-tools/auxiliary-panzer/characters", label: "Characters" },
  { href: "/arcane-tools/auxiliary-panzer/random", label: "Random" },
  { href: "/arcane-tools/auxiliary-panzer/species", label: "Species" },
  { href: "/arcane-tools/auxiliary-panzer/classes", label: "Classes" },
  { href: "/arcane-tools/auxiliary-panzer/backgrounds", label: "Backgrounds" },
  { href: "/arcane-tools/auxiliary-panzer/settings", label: "Settings" },
] as const;

export function AuxiliaryPanzerNav() {
  const pathname = usePathname();

  return (
    <nav className={`${styles.stepNav} mb-6`} aria-label="Auxiliary Panzer navigation">
      {NAV_ITEMS.map((item) => {
        const active =
          "exact" in item && item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(styles.chip, active && styles.chipSelected)}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
