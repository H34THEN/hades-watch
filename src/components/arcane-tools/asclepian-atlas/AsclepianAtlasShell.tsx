"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { OracleShell, OraclePageHeader } from "@/components/arcane-tools/OracleShell";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";
import { ATLAS_MOTTO } from "@/lib/arcane-tools/asclepian-atlas/types";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/arcane-tools/asclepian-atlas", label: "Atlas", exact: true },
  { href: "/arcane-tools/asclepian-atlas/new", label: "New Check-In" },
  { href: "/arcane-tools/asclepian-atlas/history", label: "History" },
  { href: "/arcane-tools/asclepian-atlas/patterns", label: "Patterns" },
  { href: "/arcane-tools/asclepian-atlas/settings", label: "Settings" },
] as const;

export function AsclepianAtlasShell({
  children,
  lowStim = false,
  highContrast = false,
}: {
  children: ReactNode;
  lowStim?: boolean;
  highContrast?: boolean;
}) {
  const pathname = usePathname();

  return (
    <OracleShell backHref="/arcane-tools/asclepian-atlas" backLabel="ASCLEPIAN ATLAS">
      <div className={cn(styles.inner, lowStim && styles.lowStim, highContrast && styles.highContrast)}>
        <nav className={styles.nav} aria-label="Asclepian Atlas">
          {NAV.map((link) => {
            const active =
              "exact" in link && link.exact ? pathname === link.href : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(styles.navLink, active && styles.navLinkActive)}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        {children}
      </div>
    </OracleShell>
  );
}

export function AsclepianAtlasPageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return <OraclePageHeader title={title} subtitle={subtitle ?? ATLAS_MOTTO} />;
}

export function AsclepianAtlasBadgeRow() {
  return (
    <div className={styles.badgeRow}>
      <span className={styles.badge}>Private</span>
      <span className={styles.badge}>Body Map</span>
      <span className={styles.badge}>Not Diagnosis</span>
    </div>
  );
}
