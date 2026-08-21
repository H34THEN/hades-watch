import { notFound } from "next/navigation";
import { ProfileWorldRenderer } from "@/components/profile/ProfileWorldRenderer";
import { XenobiologyDossierPanel } from "@/components/xenobiology/XenobiologyDossierPanel";
import { AccessDenied } from "@/components/layout/AccessDenied";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { getPublicProfileByHandle } from "@/lib/queries/profile-world";
import { getXenobiologyDossierForUser } from "@/lib/xenobiology/dossier/queries";
import { getActiveRelicConfigForUser, resolveNetNeighborsForConfig } from "@/lib/queries/relic-zone";
import { RESERVED_CALLSIGNS } from "@/lib/profile/callsign";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Profile World" };

export default async function PublicProfileWorldPage({
  params,
}: {
  params: Promise<{ callsign: string }>;
}) {
  const { callsign } = await params;
  const normalized = callsign.toLowerCase().trim();

  if (RESERVED_CALLSIGNS.has(normalized)) {
    notFound();
  }

  const viewer = await getSessionUser();
  if (!viewer || !isApprovedUser(viewer)) {
    return (
      <AccessDenied
        title="Approval Required"
        message="Viewing operative profile worlds requires approved clearance."
      />
    );
  }

  const world = await getPublicProfileByHandle(callsign, viewer.id);
  if (!world) notFound();

  const character = await prisma.character.findFirst({
    where: { callsign: { equals: normalized, mode: "insensitive" } },
    select: { userId: true },
  });
  const relicConfig = character
    ? await getActiveRelicConfigForUser(character.userId)
    : null;
  const resolvedNetNeighbors = relicConfig
    ? await resolveNetNeighborsForConfig(relicConfig)
    : [];
  const xenobiologyDossier = character
    ? await getXenobiologyDossierForUser(character.userId)
    : null;

  return (
    <>
      {xenobiologyDossier ? (
        <div className="mx-auto max-w-[1600px] px-4 pt-6 md:px-8">
          <XenobiologyDossierPanel dossier={xenobiologyDossier} />
        </div>
      ) : null}
      <ProfileWorldRenderer
      world={world}
      relicConfig={relicConfig}
      resolvedNetNeighbors={resolvedNetNeighbors}
      showEditLinks={world.isOwner}
      isPublicView={!world.isOwner}
    />
    </>
  );
}
