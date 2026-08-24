import { PageShell } from "@/components/layout/PageShell";
import { XenobiomeForgeDashboard } from "@/components/xenobiology/XenobiomeForgeDashboard";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  XENOBIOME_FORGE_DESCRIPTION,
  XENOBIOME_FORGE_EYEBROW,
  XENOBIOME_FORGE_SUBTITLE,
  XENOBIOME_FORGE_TITLE,
  XENOBIOLOGY_COMPENDIUM_ROUTE,
} from "@/lib/xenobiology/constants";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Xenobiome Forge",
  description:
    "Underwatch Xenobiology Field Terminal — chart worlds, draft specimen dossiers, and prepare discoveries for the Compendium.",
  robots: { index: false, follow: false },
};

export default async function XenobiomeForgePage() {
  const user = await requireApprovedAuth();
  const connectedCompanionCount = await prisma.xenobiologyCompanionSession.count({
    where: { userId: user.id, revokedAt: null },
  });

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell
        backHref="/arcane-tools"
        backLabel="Arcane Tools"
        secondaryHref={XENOBIOLOGY_COMPENDIUM_ROUTE}
        secondaryLabel="Compendium"
        currentPath="/xenobiology"
      >
        <XenobiologyHeader
          eyebrow={XENOBIOME_FORGE_EYEBROW}
          title={XENOBIOME_FORGE_TITLE}
          subtitle={XENOBIOME_FORGE_SUBTITLE}
          intro={XENOBIOME_FORGE_DESCRIPTION}
        />
        <XenobiomeForgeDashboard connectedCompanionCount={connectedCompanionCount} />
      </XenobiologyShell>
    </PageShell>
  );
}
