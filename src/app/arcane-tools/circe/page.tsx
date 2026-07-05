import Link from "next/link";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CircePrivacyNotice } from "@/components/circe/CircePrivacyNotice";
import { CirceShell } from "@/components/circe/CirceShell";
import { CirceSpecterPanel } from "@/components/circe/CirceSpecterPanel";
import { CirceStrandTimeline } from "@/components/circe/CirceColorBead";
import styles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { resolveDisplaySettings } from "@/lib/circe/display-settings";
import { getCirceHomeSummary, getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-3 font-mono text-xs tracking-widest text-primary uppercase">{title}</h2>
      <div className={styles.grid}>{children}</div>
    </section>
  );
}

function NavCard({ href, label, title, detail }: { href: string; label: string; title: string; detail?: string }) {
  return (
    <Link href={href} className={styles.cardLink}>
      <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
        <p className={styles.actionLabel}>{label}</p>
        <h3 className={styles.actionTitle}>{title}</h3>
        {detail ? <p className="mt-2 text-xs text-muted-foreground">{detail}</p> : null}
      </article>
    </Link>
  );
}

export default async function CirceHomePage() {
  const user = await requireApprovedAuth();
  const [summary, settings] = await Promise.all([
    getCirceHomeSummary(user.id),
    getOrCreateCirceSettings(user.id),
  ]);
  const display = resolveDisplaySettings(settings);

  return (
    <CirceShell>
      <CircePageHeader title="CIRCE" subtitle="Private emotional telemetry. Start with the body." />

      <CirceSpecterPanel settings={settings} context="home" />

      <CirceHudPanel accent title="daily.companion" className="mt-4">
        <p className="text-sm">{summary.greeting}</p>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {summary.companionLines.map((line: string) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </CirceHudPanel>

      {summary.strandPreview.length > 0 ? (
        <CirceHudPanel title="strand.preview" className="mt-4">
          <CirceStrandTimeline entries={summary.strandPreview} lowStim={display.lowStim} layout="horizontal" />
        </CirceHudPanel>
      ) : null}

      <Section title="Start">
        <NavCard href="/arcane-tools/circe/check-in" label="Primary" title="Start with the body" />
        <NavCard href="/arcane-tools/circe/regulate" label="Regulate" title="Regulation Library" />
        <NavCard href="/arcane-tools/circe/journal/new" label="Note" title="Quick Note" />
      </Section>

      <Section title="Review">
        <NavCard href="/arcane-tools/circe/journal" label="Chronicle" title="Private Journal" />
        <NavCard href="/arcane-tools/circe/review" label="Memory" title="Review" />
        <NavCard href="/arcane-tools/circe/cards" label="Deck" title="Signal Cards" />
        <NavCard href="/arcane-tools/circe/codex" label="Codex" title="Emotion Codex" />
      </Section>

      <Section title="Visualize">
        <NavCard href="/arcane-tools/circe/strands" label="Color" title="Color Strands" />
        <NavCard href="/arcane-tools/circe/calendar" label="Calendar" title="Mood Calendar" />
        <NavCard href="/arcane-tools/circe/blanket" label="Blanket" title="Mood Blanket" />
        <NavCard href="/arcane-tools/circe/analytics" label="Console" title="Analytics" />
        <NavCard href="/arcane-tools/circe/body-map" label="Body" title="Body Map" detail={summary.topBodyAreaWeek ? `This week: ${summary.topBodyAreaWeek}` : undefined} />
        <NavCard href="/arcane-tools/circe/patterns" label="Observe" title="Patterns" />
      </Section>

      <Section title="Customize">
        <NavCard href="/arcane-tools/circe/settings/display" label="HUD" title="Display Settings" />
        <NavCard href="/arcane-tools/circe/settings/specter" label="Specter" title="Specter Settings" />
        <NavCard href="/arcane-tools/circe/settings" label="Privacy" title="Settings" />
        <NavCard href="/arcane-tools/circe/device" label="Sync" title="Device Sync" />
      </Section>

      <div className="mt-6">
        <CircePrivacyNotice />
      </div>
    </CirceShell>
  );
}
