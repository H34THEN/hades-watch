import {
  ENCRYPTED_BIO_STARTER_ENCRYPTED_LINE,
  mergeRelicModuleData,
} from "@/lib/profile/profile-module-templates";
import type { ProfileWorldData } from "@/lib/queries/profile-world";
import type { NetNeighborPublicCard } from "@/lib/queries/net-neighbors";
import { getCompletedMissionRecords } from "@/lib/profile/mission-records";

export type BioClearanceLabel = "public" | "private";
export type CipherDisplayMode = "compact" | "full" | "badges";
export type NetNeighborDisplayMode = "list" | "button-wall" | "banner-stack" | "chips";

export interface EncryptedBiographyData {
  title?: string;
  publicBio?: string;
  encryptedLine?: string;
  clearanceLabel?: BioClearanceLabel;
  updatedAt?: string;
}

export interface CipherStandingData {
  displayMode?: CipherDisplayMode;
  motto?: string;
}

export type MissionDisplayMode = "compact" | "full" | "timeline";

export interface MissionRecordsData {
  title?: string;
  intro?: string;
  displayMode?: MissionDisplayMode;
  showFactionMarks?: boolean;
  showRewards?: boolean;
  showDates?: boolean;
}

export interface SignalSoundtrackData {
  title?: string;
  intro?: string;
}

export interface NetNeighborLinkEntry {
  id: string;
  source: "approved";
  neighborId: string;
}

export interface NetNeighborLinksData {
  displayMode?: NetNeighborDisplayMode;
  entries: NetNeighborLinkEntry[];
}

export interface RelicModuleData {
  encryptedBiography?: EncryptedBiographyData;
  cipherStanding?: CipherStandingData;
  netNeighborLinks?: NetNeighborLinksData;
  missionRecords?: MissionRecordsData;
  signalSoundtrack?: SignalSoundtrackData;
}

export type ModuleContentStatus =
  | "hidden"
  | "visible-starter"
  | "visible-custom"
  | "needs-review";

export const BIO_PUBLIC_MAX = 1500;
export const BIO_LINE_MAX = 200;
export const CIPHER_MOTTO_MAX = 200;
export const MODULE_TITLE_MAX = 80;
export const MISSION_INTRO_MAX = 300;

const UNSAFE_URL_PREFIXES = ["javascript:", "data:", "file:", "vbscript:"];

export function sanitizePlainTextInput(raw: string, maxLen: number): string {
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
    .slice(0, maxLen);
}

/** Trim edges — use on save/publish, not on live keystrokes (trim strips trailing spaces). */
export function sanitizePlainText(raw: string, maxLen: number): string {
  return sanitizePlainTextInput(raw, maxLen).trim();
}

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (UNSAFE_URL_PREFIXES.some((p) => lower.startsWith(p))) return false;
  return lower.startsWith("https://") || lower.startsWith("http://");
}

export function parseRelicModuleData(raw: unknown): RelicModuleData {
  if (!raw || typeof raw !== "object") return mergeRelicModuleData(undefined);
  const data = raw as RelicModuleData;
  return mergeRelicModuleData({
    encryptedBiography: data.encryptedBiography
      ? sanitizeEncryptedBiography(data.encryptedBiography)
      : undefined,
    cipherStanding: data.cipherStanding
      ? sanitizeCipherStanding(data.cipherStanding)
      : undefined,
    netNeighborLinks: data.netNeighborLinks
      ? sanitizeNetNeighborLinks(data.netNeighborLinks)
      : undefined,
    missionRecords: data.missionRecords
      ? sanitizeMissionRecords(data.missionRecords)
      : undefined,
    signalSoundtrack: data.signalSoundtrack
      ? sanitizeSignalSoundtrack(data.signalSoundtrack)
      : undefined,
  });
}

export function sanitizeEncryptedBiographyInput(raw: EncryptedBiographyData): EncryptedBiographyData {
  return {
    title: sanitizePlainTextInput(raw.title ?? "", MODULE_TITLE_MAX) || undefined,
    publicBio: sanitizePlainTextInput(raw.publicBio ?? "", BIO_PUBLIC_MAX),
    encryptedLine: sanitizePlainTextInput(raw.encryptedLine ?? "", BIO_LINE_MAX),
    clearanceLabel: raw.clearanceLabel === "private" ? "private" : "public",
    updatedAt: raw.updatedAt,
  };
}

export function sanitizeEncryptedBiography(raw: EncryptedBiographyData): EncryptedBiographyData {
  return {
    title: sanitizePlainText(raw.title ?? "", MODULE_TITLE_MAX) || undefined,
    publicBio: sanitizePlainText(raw.publicBio ?? "", BIO_PUBLIC_MAX),
    encryptedLine: sanitizePlainText(raw.encryptedLine ?? "", BIO_LINE_MAX),
    clearanceLabel: raw.clearanceLabel === "private" ? "private" : "public",
    updatedAt: raw.updatedAt,
  };
}

export function sanitizeCipherStandingInput(raw: CipherStandingData): CipherStandingData {
  const mode = raw.displayMode;
  const displayMode: CipherDisplayMode =
    mode === "compact" || mode === "badges" ? mode : "full";
  return {
    displayMode,
    motto: sanitizePlainTextInput(raw.motto ?? "", CIPHER_MOTTO_MAX),
  };
}

export function sanitizeCipherStanding(raw: CipherStandingData): CipherStandingData {
  const mode = raw.displayMode;
  const displayMode: CipherDisplayMode =
    mode === "compact" || mode === "badges" ? mode : "full";
  return {
    displayMode,
    motto: sanitizePlainText(raw.motto ?? "", CIPHER_MOTTO_MAX),
  };
}

export function sanitizeMissionRecordsInput(raw: MissionRecordsData): MissionRecordsData {
  return sanitizeMissionRecords(raw, false);
}

export function sanitizeMissionRecords(
  raw: MissionRecordsData,
  trim = true,
): MissionRecordsData {
  const sanitize = trim ? sanitizePlainText : sanitizePlainTextInput;
  const mode = raw.displayMode;
  const displayMode: MissionDisplayMode =
    mode === "compact" || mode === "timeline" ? mode : "full";
  return {
    title: sanitize(raw.title ?? "", MODULE_TITLE_MAX) || undefined,
    intro: sanitize(raw.intro ?? "", MISSION_INTRO_MAX),
    displayMode,
    showFactionMarks: raw.showFactionMarks !== false,
    showRewards: raw.showRewards !== false,
    showDates: raw.showDates !== false,
  };
}

export function sanitizeSignalSoundtrackInput(raw: SignalSoundtrackData): SignalSoundtrackData {
  return sanitizeSignalSoundtrack(raw, false);
}

export function sanitizeSignalSoundtrack(
  raw: SignalSoundtrackData,
  trim = true,
): SignalSoundtrackData {
  const sanitize = trim ? sanitizePlainText : sanitizePlainTextInput;
  return {
    title: sanitize(raw.title ?? "", MODULE_TITLE_MAX) || undefined,
    intro: sanitize(raw.intro ?? "", MISSION_INTRO_MAX),
  };
}

export function sanitizeNetNeighborLinks(raw: NetNeighborLinksData): NetNeighborLinksData {
  const mode = raw.displayMode;
  const displayMode: NetNeighborDisplayMode =
    mode === "list" || mode === "banner-stack" || mode === "chips"
      ? mode
      : "button-wall";
  const entries = Array.isArray(raw.entries)
    ? raw.entries
        .filter(
          (e): e is NetNeighborLinkEntry =>
            !!e &&
            typeof e === "object" &&
            typeof (e as NetNeighborLinkEntry).id === "string" &&
            (e as NetNeighborLinkEntry).source === "approved" &&
            typeof (e as NetNeighborLinkEntry).neighborId === "string",
        )
        .slice(0, 24)
    : [];
  return { displayMode, entries };
}

export function hasCustomEncryptedBiography(
  data: EncryptedBiographyData | undefined,
  world?: ProfileWorldData,
): boolean {
  if (data?.publicBio?.trim()) return true;
  if (
    data?.encryptedLine?.trim() &&
    data.encryptedLine !== ENCRYPTED_BIO_STARTER_ENCRYPTED_LINE
  ) {
    return true;
  }
  if (world?.avatar?.bio?.trim() || world?.motto?.trim()) return true;
  return false;
}

export function hasCustomCipherStanding(data: CipherStandingData | undefined): boolean {
  return !!data?.motto?.trim();
}

export function hasCustomNetNeighborLinks(
  data: NetNeighborLinksData | undefined,
  world?: ProfileWorldData,
): boolean {
  if ((data?.entries?.length ?? 0) > 0) return true;
  if ((world?.links.length ?? 0) > 0 || (world?.profileButtons.length ?? 0) > 0) {
    return true;
  }
  return false;
}

export function hasCustomMissionRecords(data: MissionRecordsData | undefined): boolean {
  return !!data?.intro?.trim();
}

export function getModuleContentStatus(
  moduleType: "bio" | "ciphers" | "links" | "missions",
  visible: boolean,
  moduleData: RelicModuleData | undefined,
  world?: ProfileWorldData,
): ModuleContentStatus {
  if (!visible) return "hidden";
  switch (moduleType) {
    case "bio":
      return hasCustomEncryptedBiography(moduleData?.encryptedBiography, world)
        ? "visible-custom"
        : "visible-starter";
    case "ciphers":
      return hasCustomCipherStanding(moduleData?.cipherStanding) ||
        (world?.dossier.cipherBadges.length ?? 0) > 0 ||
        (world?.dossier.history.ciphersSolved ?? 0) > 0
        ? "visible-custom"
        : "visible-starter";
    case "links":
      return hasCustomNetNeighborLinks(moduleData?.netNeighborLinks, world)
        ? "visible-custom"
        : "visible-starter";
    case "missions": {
      const completed = world
        ? getCompletedMissionRecords(world.dossier).length > 0
        : false;
      return completed || hasCustomMissionRecords(moduleData?.missionRecords)
        ? "visible-custom"
        : "visible-starter";
    }
    default:
      return "visible-starter";
  }
}

export function resolveBioDisplay(
  data: EncryptedBiographyData | undefined,
  world: ProfileWorldData,
  isPublicView: boolean,
): { publicBio: string; encryptedLine: string; isStarter: boolean; clearanceLabel: string } {
  const bio = data ?? {};
  if (bio.clearanceLabel === "private" && isPublicView) {
    return {
      publicBio: "",
      encryptedLine: "BIOGRAPHY STATUS: CLEARANCE RESTRICTED // SIGNAL ENCRYPTED",
      isStarter: true,
      clearanceLabel: "Private Draft",
    };
  }

  const fromModule = bio.publicBio?.trim();
  const fromAvatar = world.avatar?.bio?.trim();
  const fromMotto = world.motto?.trim();
  const publicBio = fromModule || fromAvatar || fromMotto || "";
  const isStarter = !publicBio;

  return {
    publicBio,
    encryptedLine:
      bio.encryptedLine?.trim() ||
      (isStarter
        ? "BIOGRAPHY STATUS: PARTIALLY REDACTED // AWAITING USER INPUT"
        : "BIOGRAPHY STATUS: DECRYPTED // PUBLIC RELIC"),
    isStarter,
    clearanceLabel:
      bio.clearanceLabel === "private" ? "Private Draft" : "Public Relic",
  };
}

export function resolveNetNeighborEntries(
  data: NetNeighborLinksData | undefined,
  resolved: NetNeighborPublicCard[],
  world: ProfileWorldData,
): { neighbors: NetNeighborPublicCard[]; isStarter: boolean } {
  const pinned = resolved.filter(Boolean);
  if (pinned.length > 0) {
    return { neighbors: pinned, isStarter: false };
  }
  if (world.profileButtons.length > 0 || world.links.length > 0) {
    return { neighbors: [], isStarter: false };
  }
  return { neighbors: [], isStarter: true };
}
