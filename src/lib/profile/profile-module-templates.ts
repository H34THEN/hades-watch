import type {
  EncryptedBiographyData,
  CipherStandingData,
  NetNeighborLinksData,
  MissionRecordsData,
  RelicModuleData,
} from "@/lib/profile/profile-module-data";
import { defaultSignalSoundtrackData } from "@/lib/profile/signal-soundtrack";

export const ENCRYPTED_BIO_DEFAULT_TITLE = "ENCRYPTED BIOGRAPHY";

export const ENCRYPTED_BIO_STARTER_PUBLIC =
  "This operative has not decrypted their public biography yet. The signal is present, but the story remains under black wax.";

export const ENCRYPTED_BIO_STARTER_ENCRYPTED_LINE =
  "BIOGRAPHY STATUS: PARTIALLY REDACTED // AWAITING USER INPUT";

export const CIPHER_STANDING_DEFAULT_TITLE = "CIPHER STANDING";

export const CIPHER_STANDING_STARTER_BODY =
  "No cipher marks have been recorded yet. The Oracular Relay is listening, but no solved signal has entered this relic.";

export const CIPHER_STANDING_STARTER_STATUS = {
  relayStatus: "Uninitiated",
  cipherRank: "Signal Unread",
  solvedSignals: 0,
  hintPolicy: "Hints are allowed. Shame is not.",
} as const;

export const NET_NEIGHBOR_DEFAULT_TITLE = "NET NEIGHBOR LINKS";

export const NET_NEIGHBOR_STARTER_BODY =
  "No Net Neighbor links have been pinned yet. Add approved old-web buttons, public community resources, or safe signal links to light this shelf.";

export const MODULE_AWAITING_SIGNAL =
  "This module is enabled, but no custom content has been saved yet. A starter template is being shown until the operative edits it.";

export const PUBLIC_RELIC_EMPTY_SHELF =
  "This relic shelf has not been customized yet.";

export function defaultEncryptedBiographyData(): EncryptedBiographyData {
  return {
    title: ENCRYPTED_BIO_DEFAULT_TITLE,
    publicBio: "",
    encryptedLine: ENCRYPTED_BIO_STARTER_ENCRYPTED_LINE,
    clearanceLabel: "public",
  };
}

export function defaultCipherStandingData(): CipherStandingData {
  return {
    displayMode: "full",
    motto: "",
  };
}

export function defaultNetNeighborLinksData(): NetNeighborLinksData {
  return {
    displayMode: "button-wall",
    entries: [],
  };
}

export function defaultMissionRecordsData(): MissionRecordsData {
  return {
    title: "MISSION RECORDS",
    intro:
      "Field objectives, completed protocols, and mission echoes recorded in the Dead Index.",
    displayMode: "full",
    showFactionMarks: true,
    showRewards: true,
    showDates: true,
  };
}

export function defaultRelicModuleData(): RelicModuleData {
  return {
    encryptedBiography: defaultEncryptedBiographyData(),
    cipherStanding: defaultCipherStandingData(),
    netNeighborLinks: defaultNetNeighborLinksData(),
    missionRecords: defaultMissionRecordsData(),
    signalSoundtrack: defaultSignalSoundtrackData(),
  };
}

export function mergeRelicModuleData(raw: RelicModuleData | undefined): RelicModuleData {
  const defaults = defaultRelicModuleData();
  const defaultLinks = defaults.netNeighborLinks!;
  const rawLinks = raw?.netNeighborLinks;
  return {
    encryptedBiography: {
      ...defaults.encryptedBiography,
      ...(raw?.encryptedBiography ?? {}),
    },
    cipherStanding: {
      ...defaults.cipherStanding,
      ...(raw?.cipherStanding ?? {}),
    },
    netNeighborLinks: {
      displayMode: rawLinks?.displayMode ?? defaultLinks.displayMode,
      entries: rawLinks?.entries ?? defaultLinks.entries,
    },
    missionRecords: {
      ...defaults.missionRecords,
      ...(raw?.missionRecords ?? {}),
    },
    signalSoundtrack: {
      ...defaults.signalSoundtrack,
      ...(raw?.signalSoundtrack ?? {}),
    },
  };
}
