import Link from "next/link";
import { RoleBadge } from "@/components/badges/RoleBadge";
import { StatusBadge } from "@/components/badges/StatusBadge";
import styles from "@/components/homepage/homepage.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { GlitchText } from "@/components/terminal/GlitchText";
import { LoreBlock } from "@/components/terminal/LoreBlock";
import { SystemAlert } from "@/components/terminal/SystemAlert";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";

const FACTION_PREVIEW = [
  { name: "Asclepian Veil", teaser: "Carewear, privacy, harm reduction, and survival as infrastructure." },
  { name: "Oracular Circuit", teaser: "Ciphers, signal literacy, pattern reading, and myth-tech systems work." },
  { name: "Myrmidon Grinders", teaser: "Route stewardship, sturdy workwear, civic support, and reliable hands." },
  { name: "Daedalus Foundry", teaser: "Repair culture, maker tools, avatar assets, and infrastructure that opens doors." },
  { name: "Styx Rats", teaser: "Zines, stickers, public-art weirdness, morale work, and joy that refuses deletion." },
] as const;

const MMO_SYSTEMS = [
  { title: "Character Dossier", copy: "Build a callsign, avatar, titles, badges, faction identity, and profile world." },
  { title: "Missions", copy: "Complete safe, nonviolent readiness, care, creative, archive, and community tasks." },
  { title: "Ciphers", copy: "Solve fictional puzzle transmissions and unlock Dead Index fragments." },
  { title: "Archive", copy: "Read lore, recovered fragments, public-interest resources, and faction records." },
  { title: "Community", copy: "Join moderated forums, Net Neighbors, events, and contribution pathways." },
  { title: "Forge", copy: "Help create avatar layers, badges, banners, prompts, and world assets." },
] as const;

export function LoggedOutHomepage() {
  return (
    <div className={styles.shell}>
      <section className={styles.hero} aria-labelledby="gate-heading">
        <div className="mb-4 flex items-center justify-center gap-3">
          <StatusBadge status="online" />
          <RoleBadge role="Guest" />
        </div>
        <GlitchText as="h1" className={styles.heroTitle}>
          Hades Watch
        </GlitchText>
        <p className={styles.heroSubtitle}>
          What the surface buries, the underworld remembers. An invite-only myth-tech web MMO and
          old-web community portal where operatives build identities, join underworld factions, solve
          ciphers, collect badges, archive lore, and help build the commons after the machine fails.
        </p>
        <div className={styles.heroActions}>
          <Link href="/register">
            <CommandButton>Request Access</CommandButton>
          </Link>
          <Link href="/login">
            <CommandButton prefix="$" variant="outline">
              Sign In
            </CommandButton>
          </Link>
          <Link href="/archive">
            <CommandButton variant="outline">Explore the Archive</CommandButton>
          </Link>
          <Link href="/mmo/factions">
            <CommandButton variant="outline">View the Factions</CommandButton>
          </Link>
        </div>
        <div className={styles.statusPanel} role="region" aria-label="Underwatch signal status">
          {[
            ["Gate", "Invitation Required"],
            ["Archive", "Partial Public Access"],
            ["Ciphers", "Training Fragments Available"],
            ["Factions", "Five Founding Cells Active"],
            ["Transmission", "Awaiting Your Signal"],
          ].map(([label, value]) => (
            <div key={label} className={styles.statusItem}>
              <span className={styles.statusLabel}>{label}</span>
              <span className={styles.statusValue}>{value}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>What Is Hades Watch?</p>
        <h2 className={styles.sectionHeading}>You have reached the outer gate.</h2>
        <p className={styles.sectionCopy}>
          Hades Watch is a cyberpunk gothic fantasy web MMO, community hub, and living archive. It
          blends Greek underworld myth, privacy-aware technology, old-web profile culture, puzzles,
          factions, missions, and community contribution into a shared digital world. Progress is
          earned through identity building, safe missions, ciphers, lore discovery, creative work,
          privacy literacy, repair, archiving, mutual aid, and community care — not combat-first
          grinding.
        </p>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>Enter the Underwatch</p>
        <h2 className={styles.sectionHeading}>Invitation Gateway</h2>
        <p className={styles.sectionCopy}>
          The Underwatch is invite-only while the gates are being built. Request access, sign in with
          your approved credentials, or explore public lore until your signal is cleared.
        </p>
        <div className={`${styles.grid2} mt-4`}>
          {[
            { title: "Request Access", copy: "Begin invite and onboarding flow.", href: "/register", cta: "Request Access" },
            { title: "Sign In", copy: "Return to an approved operative account.", href: "/login", cta: "Sign In" },
            { title: "Pending Approval", copy: "Check clearance if your signal is queued.", href: "/pending-approval", cta: "Check Status" },
            { title: "Public Archive", copy: "Browse safe public lore and recovered fragments.", href: "/archive", cta: "Read Archive" },
          ].map((card) => (
            <article key={card.title} className={styles.card}>
              <h3 className={styles.cardTitle}>{card.title}</h3>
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

      <section className={styles.section}>
        <p className={styles.sectionTitle}>The Five Cells</p>
        <h2 className={styles.sectionHeading}>Choose the Cell That Hears You First</h2>
        <p className={styles.sectionCopy}>
          The Chthonic Uprising is built from five founding cells. Each carries a different kind of
          survival: care, signal, steadiness, repair, and unruly joy.
        </p>
        <div className={`${styles.grid2} mt-4`}>
          {FACTION_PREVIEW.map((f) => (
            <article key={f.name} className={styles.card}>
              <h3 className={styles.cardTitle}>{f.name}</h3>
              <p className={styles.cardCopy}>{f.teaser}</p>
            </article>
          ))}
        </div>
        <Link href="/mmo/factions" className="mt-4 inline-block">
          <CommandButton size="sm">View Factions</CommandButton>
        </Link>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionTitle}>MMO Systems Preview</p>
        <h2 className={styles.sectionHeading}>Not a Game You Escape Into. A World You Help Build.</h2>
        <div className={`${styles.grid3} mt-4`}>
          {MMO_SYSTEMS.map((s) => (
            <article key={s.title} className={styles.card}>
              <h3 className={styles.loreLabel}>{s.title}</h3>
              <p className={styles.plainExplain}>{s.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.section} grid gap-6 md:grid-cols-2`}>
        <TerminalPanel title="system.status" status="online">
          <pre className="text-xs leading-relaxed text-primary/80">
            {`> NODE: hades-watch-primary
> ACCESS: invite-only
> ARCHIVE: partial public
> THREAT LEVEL: elevated (fictional)`}
          </pre>
        </TerminalPanel>
        <TerminalPanel title="network.brief" status="warning">
          <LoreBlock title="Archive Fragment" epoch="Cycle 0">
            The watchers do not sleep. They log. Every unauthorized ping echoes through the
            underworld ops layer before dissolving into null signal.
          </LoreBlock>
        </TerminalPanel>
      </section>

      <section className={styles.section}>
        <SystemAlert
          title="Community and Safety Promise"
          message="Hades Watch is fictional, privacy-aware, nonviolent, and community-centered. The world may speak in underworld myth and cyberpunk metaphor, but the community does not reward harm."
          variant="info"
        />
      </section>
    </div>
  );
}
