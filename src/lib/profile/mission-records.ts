import type { DossierData, DossierMissionEntry } from "@/lib/queries/dossier";
import type { ProfileMissionBadge } from "@/components/profile/ProfileMissionBadgeGrid";

export interface MissionTemplateRow {
  title: string;
  statusLabel: string;
  isTemplate: true;
}

export interface MissionRecordRow {
  slug: string;
  title: string;
  status: string;
  completedAt: Date | null;
  joinedAt: Date;
  factionName: string | null;
  isTemplate: false;
}

export type MissionRecordDisplayRow = MissionRecordRow | MissionTemplateRow;

export const MISSION_RECORDS_DEFAULT_TITLE = "MISSION RECORDS";

export const MISSION_RECORDS_DEFAULT_INTRO =
  "Field objectives, completed protocols, and mission echoes recorded in the Dead Index.";

export const MISSION_RECORDS_STARTER_HEADLINE =
  "NO COMPLETED MISSIONS RECORDED YET";

export const MISSION_RECORDS_STARTER_BODY =
  "The Dead Index has not logged a completed field objective for this operative. When missions are completed, this chamber will display mission titles, faction marks, completion dates, and earned relic traces.";

export const MISSION_RECORDS_TEMPLATE_ROWS: MissionTemplateRow[] = [
  { title: "BLACK CLINIC READINESS", statusLabel: "Pending Echo", isTemplate: true },
  { title: "ORACLE HYGIENE CHECK", statusLabel: "Pending Echo", isTemplate: true },
  { title: "GATEWATCH READINESS MAP", statusLabel: "Pending Echo", isTemplate: true },
  { title: "LABYRINTH REPAIR LOG", statusLabel: "Pending Echo", isTemplate: true },
  { title: "MORALE SIGNAL DROP", statusLabel: "Pending Echo", isTemplate: true },
];

export function getCompletedMissionParticipations(
  dossier: DossierData,
): DossierMissionEntry[] {
  return dossier.history.recentMissions.filter(
    (m) => m.status === "Completed" || m.completedAt != null,
  );
}

export function getCompletedMissionRecords(dossier: DossierData): MissionRecordRow[] {
  return getCompletedMissionParticipations(dossier).map((m) => ({
    slug: m.slug,
    title: m.title,
    status: m.status,
    completedAt: m.completedAt,
    joinedAt: m.joinedAt,
    factionName: dossier.faction?.name ?? dossier.allianceMembership?.name ?? null,
    isTemplate: false,
  }));
}

export function getVerifiedMissionBadges(dossier: DossierData): ProfileMissionBadge[] {
  return dossier.missionBadges.filter((b) => b.verificationStatus !== "Rejected");
}

export function buildMissionRecordRows(dossier: DossierData): {
  rows: MissionRecordDisplayRow[];
  isStarter: boolean;
} {
  const completed = getCompletedMissionRecords(dossier);
  if (completed.length > 0) {
    return { rows: completed, isStarter: false };
  }
  return { rows: MISSION_RECORDS_TEMPLATE_ROWS, isStarter: true };
}

export function missionDetailHref(slug: string): string {
  return `/mmo/missions/${slug}`;
}
