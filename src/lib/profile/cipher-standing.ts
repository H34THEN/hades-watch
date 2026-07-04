import type { DossierData } from "@/lib/queries/dossier";
import {
  CIPHER_STANDING_STARTER_STATUS,
} from "@/lib/profile/profile-module-templates";

export const CIPHER_RANKS = [
  "Signal Unread",
  "Static Listener",
  "Cipher Initiate",
  "Signal Reader",
  "Index Scribe",
  "Oracle Keybearer",
  "Dead Index Adept",
] as const;

export type CipherRank = (typeof CIPHER_RANKS)[number];

export interface CipherStandingDisplay {
  relayStatus: string;
  cipherRank: CipherRank;
  solvedSignals: number;
  hintPolicy: string;
  nextAction: string;
  ciphersHref: string;
  relayHref: string;
}

function rankFromSolveCount(count: number): CipherRank {
  if (count <= 0) return "Signal Unread";
  if (count === 1) return "Static Listener";
  if (count <= 3) return "Cipher Initiate";
  if (count <= 6) return "Signal Reader";
  if (count <= 10) return "Index Scribe";
  if (count <= 15) return "Oracle Keybearer";
  return "Dead Index Adept";
}

function relayStatusFromSolveCount(count: number): string {
  if (count <= 0) return CIPHER_STANDING_STARTER_STATUS.relayStatus;
  if (count === 1) return "First Signal Received";
  if (count <= 5) return "Relay Active";
  return "Oracle Linked";
}

export function buildCipherStandingDisplay(dossier: DossierData): CipherStandingDisplay {
  const solvedSignals = dossier.history.ciphersSolved;
  const cipherRank = rankFromSolveCount(solvedSignals);

  let nextAction = "Open the Oracular Relay and decode your first signal.";
  if (solvedSignals === 0) {
    nextAction = "Visit /ciphers and enter the Oracular Relay to begin.";
  } else if (solvedSignals < 3) {
    nextAction = "Solve more relay ciphers to advance your standing.";
  } else {
    nextAction = "Continue the C1PH3R CR4K3R chain for deeper clearance.";
  }

  return {
    relayStatus: relayStatusFromSolveCount(solvedSignals),
    cipherRank,
    solvedSignals,
    hintPolicy: CIPHER_STANDING_STARTER_STATUS.hintPolicy,
    nextAction,
    ciphersHref: "/ciphers",
    relayHref: "/mmo/rooms/oracular-relay",
  };
}
