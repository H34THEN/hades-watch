import Link from "next/link";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import styles from "@/components/xenobiology/xenobiology.module.css";

type DossierData = Awaited<
  ReturnType<typeof import("@/lib/xenobiology/dossier/queries").getXenobiologyDossierForUser>
>;

export function XenobiologyDossierPanel({ dossier }: { dossier: DossierData }) {
  if (
    dossier.stats.firstDiscoveries === 0 &&
    dossier.stats.publicObservations === 0
  ) {
    return null;
  }

  return (
    <TerminalPanel title="xenobiology.dossier" className="mb-8">
      <h2 className={styles.sectionTitle}>Xenobiology Dossier</h2>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="First Discoveries" value={dossier.stats.firstDiscoveries} />
        <Stat label="Named Discoveries" value={dossier.stats.namedDiscoveries} />
        <Stat label="Public Observations" value={dossier.stats.publicObservations} />
        <Stat label="Fauna Cataloged" value={dossier.stats.faunaCataloged} />
        <Stat label="Flora Cataloged" value={dossier.stats.floraCataloged} />
        <Stat label="Biomes Charted" value={dossier.stats.biomesCharted} />
      </dl>

      {dossier.firstDiscoveries.length ? (
        <section className="mt-6">
          <h3 className={styles.sectionLabel}>First Discoveries</h3>
          <ul className="mt-2 space-y-2">
            {dossier.firstDiscoveries.slice(0, 6).map((item) => (
              <li key={item.registryEntryId} className="text-sm">
                <Link href={item.compendiumHref} className="underline">
                  {item.canonicalCommonName ?? "Unnamed Signal"}
                </Link>
                <span className="ml-2 font-mono text-xs text-muted-foreground">
                  {item.displayFingerprint}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {dossier.observations.length ? (
        <section className="mt-6">
          <h3 className={styles.sectionLabel}>Public Observations</h3>
          <ul className="mt-2 space-y-2">
            {dossier.observations.slice(0, 6).map((item) => (
              <li key={item.publicationId} className="text-sm">
                <Link href={item.compendiumHref} className="underline">
                  {item.publicTitle}
                </Link>
                {item.isFirstDiscovery ? (
                  <span className="ml-2 text-xs text-muted-foreground">First discovery</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </TerminalPanel>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className={styles.sectionLabel}>{label}</dt>
      <dd className="mt-1 font-mono text-lg">{value}</dd>
    </div>
  );
}
