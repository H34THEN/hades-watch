import Link from "next/link";
import { RoleBadge } from "@/components/badges/RoleBadge";
import styles from "@/components/homepage/homepage.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { getHighestRole } from "@/lib/auth/roles";
import type { SessionUser } from "@/lib/auth/session";

export function PendingMemberHomepage({ user }: { user: SessionUser }) {
  const callsign = user.name ?? user.email.split("@")[0] ?? "Operative";
  const primaryRole = getHighestRole(user.roles);

  return (
    <div className={styles.shell}>
      <section className={styles.commandHero}>
        <p className={styles.sectionTitle}>Underwatch Command</p>
        <h1 className={styles.commandTitle}>Signal Pending</h1>
        <p className={styles.callsign}>{callsign}</p>
        <p className={styles.commandMeta}>
          Your signal has reached the riverbank. Approval is pending. While the gates verify your
          mark, you may review public lore and prepare your callsign.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <RoleBadge role={primaryRole} />
        </div>
        <div className={`${styles.heroActions} justify-start`}>
          <Link href="/pending-approval">
            <CommandButton>Check Approval Status</CommandButton>
          </Link>
          <Link href="/archive">
            <CommandButton variant="outline">Explore Public Lore</CommandButton>
          </Link>
          <Link href="/profile/world">
            <CommandButton variant="outline">Prepare Dossier</CommandButton>
          </Link>
        </div>
      </section>

      <TerminalPanel title="access.queue" className="mb-8" status="warning">
        <SystemAlert
          title="Awaiting Clearance"
          message="The gate has your mark. Wait for the river to answer. Some chambers open after operative approval."
          variant="warning"
        />
      </TerminalPanel>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>While You Wait</p>
        <div className={styles.grid2}>
          {[
            { title: "Public Archive", copy: "Read safe lore fragments and recovered transmissions.", href: "/archive", cta: "Read Archive" },
            { title: "The Five Cells", copy: "Review faction cells before choosing your primary signal.", href: "/mmo/factions", cta: "View Factions" },
            { title: "About Hades Watch", copy: "Learn what the Underwatch is building.", href: "/about", cta: "Learn More" },
            { title: "Support", copy: "Questions about clearance or access.", href: "/support", cta: "Support" },
          ].map((card) => (
            <article key={card.title} className={styles.card}>
              <h2 className={styles.cardTitle}>{card.title}</h2>
              <p className={styles.cardCopy}>{card.copy}</p>
              <Link href={card.href}>
                <CommandButton size="sm" variant="outline">
                  {card.cta}
                </CommandButton>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
