import { getEnv } from "@/lib/env";
import { COMPANION_CALLBACK_PATH, COMPANION_CLIENT_ID } from "@/lib/xenobiology/companion/constants";

export type CompanionClientDefinition = {
  clientId: string;
  name: string;
  native: boolean;
  pkceRequired: boolean;
};

const CLIENT_DEFINITIONS: Record<string, CompanionClientDefinition> = {
  [COMPANION_CLIENT_ID]: {
    clientId: COMPANION_CLIENT_ID,
    name: "Xenobiome Forge Companion",
    native: true,
    pkceRequired: true,
  },
};

export function getAllowedRedirectUris(clientId: string): string[] {
  if (clientId !== COMPANION_CLIENT_ID) return [];
  const base = getEnv().NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const uris = new Set<string>([
    `${base}${COMPANION_CALLBACK_PATH}`,
    `https://hadeswatch.com${COMPANION_CALLBACK_PATH}`,
  ]);
  return [...uris];
}

export function getCompanionClient(clientId: string): CompanionClientDefinition | null {
  return CLIENT_DEFINITIONS[clientId] ?? null;
}

export function isAllowedRedirectUri(clientId: string, redirectUri: string): boolean {
  return getAllowedRedirectUris(clientId).includes(redirectUri);
}
