"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { DiceSafetyNotice } from "@/components/mmo/dice/DiceSafetyNotice";
import styles from "@/components/mmo/dice/dice.module.css";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/mmo/dice", label: "Hub", exact: true },
  { href: "/mmo/dice/fates", label: "Fates" },
  { href: "/mmo/dice/cerberus", label: "Cerberus" },
  { href: "/mmo/dice/practice", label: "Practice" },
  { href: "/mmo/dice/daily", label: "Daily" },
  { href: "/mmo/dice/ledger", label: "Ledger" },
  { href: "/mmo/dice/rewards", label: "Rewards" },
  { href: "/mmo/dice/rules", label: "Rules" },
] as const;

function isActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DiceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className={styles.shell}>
      <div className={styles.inner}>
        <DiceSafetyNotice compact />
        <nav className={styles.nav} aria-label="Dice Against the Fates">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                styles.navLink,
                isActive(pathname, link.href, "exact" in link && link.exact) && styles.navLinkActive,
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </div>
  );
}
