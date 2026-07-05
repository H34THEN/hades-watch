import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import {
  AuxiliaryPanzerPageHeader,
  AuxiliaryPanzerSafetyNotice,
  AuxiliaryPanzerShell,
  AuxiliaryPanzerStat,
} from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerShell";
import { AuxiliaryPanzerNav } from "@/components/arcane-tools/auxiliary-panzer/AuxiliaryPanzerNav";
import styles from "@/components/arcane-tools/oracle.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { countAuxiliaryPanzerCharacters } from "@/lib/arcane-tools/auxiliary-panzer/queries";
import {
  AUXILIARY_PANZER_SPECIES,
  AUXILIARY_PANZER_CLASSES,
  AUXILIARY_PANZER_BACKGROUNDS,
} from "@/lib/arcane-tools/auxiliary-panzer/seed-data";

export const metadata = {
  title: "AUXILIARY PANZER",
  description: "Character forge, dossier console, and avatar-linked sheet builder.",
};

export default async function AuxiliaryPanzerHomePage() {
  const user = await requireApprovedAuth();
  const dossierCount = await countAuxiliaryPanzerCharacters(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <AuxiliaryPanzerShell>
        <AuxiliaryPanzerPageHeader
          title="AUXILIARY PANZER"
          subtitle="Build, save, and present tabletop fantasy character dossiers with a myth-tech HUD layer."
        />
        <AuxiliaryPanzerNav />
        <AuxiliaryPanzerSafetyNotice compact />

        <div className={`${styles.grid} my-6`}>
          <AuxiliaryPanzerStat label="Your dossiers" value={dossierCount} />
          <AuxiliaryPanzerStat label="Species frames" value={AUXILIARY_PANZER_SPECIES.filter((s) => s.enabled).length} />
          <AuxiliaryPanzerStat label="Class engines" value={AUXILIARY_PANZER_CLASSES.filter((c) => c.enabled).length} />
          <AuxiliaryPanzerStat label="Origin files" value={AUXILIARY_PANZER_BACKGROUNDS.filter((b) => b.enabled).length} />
        </div>

        <div className={styles.grid}>
          <Link href="/arcane-tools/auxiliary-panzer/builder" className={styles.cardLink}>
            <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
              <p className={styles.actionLabel}>Build Console</p>
              <h2 className={styles.actionTitle}>New Character</h2>
              <p className="mt-2 text-sm text-muted-foreground">Step through the full 15-panel builder wizard.</p>
            </article>
          </Link>
          <Link href="/arcane-tools/auxiliary-panzer/random" className={styles.cardLink}>
            <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
              <p className={styles.actionLabel}>Random</p>
              <h2 className={styles.actionTitle}>Guided Random Build</h2>
              <p className="mt-2 text-sm text-muted-foreground">Roll elements, then edit every result before saving.</p>
            </article>
          </Link>
          <Link href="/arcane-tools/auxiliary-panzer/characters" className={styles.cardLink}>
            <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
              <p className={styles.actionLabel}>Archive</p>
              <h2 className={styles.actionTitle}>Your Dossiers</h2>
              <p className="mt-2 text-sm text-muted-foreground">Browse, view, and export saved characters.</p>
            </article>
          </Link>
        </div>
      </AuxiliaryPanzerShell>
    </PageShell>
  );
}
