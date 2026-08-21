import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyCanonicalName } from "@/components/xenobiology/XenobiologyCanonicalName";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { entityTypeLabel } from "@/lib/xenobiology/enums";
import { listMyNamingClaims } from "@/lib/xenobiology/naming/queries";
import { XENOBIOME_FORGE_EYEBROW } from "@/lib/xenobiology/constants";

export const dynamic = "force-dynamic";

export default async function MyNamingClaimsPage() {
  const user = await requireApprovedAuth();
  const claims = await listMyNamingClaims(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref="/xenobiology" backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title="MY NAMING CLAIMS"
          subtitle="First-discoverer naming privilege for registered Compendium identities"
        />

        {claims.length ? (
          <div className={`${styles.grid} mt-6`}>
            {claims.map((claim) => (
              <article key={claim.registryEntryId} className={styles.panel}>
                <p className={styles.sectionLabel}>{entityTypeLabel(claim.entityType)}</p>
                <XenobiologyCanonicalName canonical={claim.canonical} />
                <p className={`${styles.cardCopy} font-mono text-xs`}>{claim.displayFingerprint}</p>
                <p className={`${styles.cardCopy} text-xs`}>
                  Registered {claim.registeredAt.toLocaleDateString()}
                </p>
                <div className={styles.ctaRow}>
                  <Link href={`/xenobiology/discovery/${claim.registryEntryId}/name`}>
                    <CommandButton variant="outline">
                      {claim.canonical.publicState === "named" ? "Propose Rename" : "Propose Name"}
                    </CommandButton>
                  </Link>
                  <Link href={`/compendium/specimen/${claim.fullFingerprint}`}>
                    <CommandButton variant="outline">Compendium</CommandButton>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.zeroState} role="status">
            No published first discoveries eligible for naming yet.
          </div>
        )}
      </XenobiologyShell>
    </PageShell>
  );
}
