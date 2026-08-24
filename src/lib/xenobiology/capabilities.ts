import type {
  XenobiologyCapabilities,
  XenobiologyFeatureFlags,
  XenobiologyTerminalStatus,
} from "@/lib/xenobiology/types";

/** Website-side capability truth for Phase 2. */
export const XENOBIology_CAPABILITIES: XenobiologyCapabilities = {
  fieldTerminal: true,
  publicCompendium: true,
  privateRecords: true,
  fingerprintProtocol: true,
  discoveryClaims: true,
  publicPublication: true,
  naming: true,
  generationEngine: true,
  mediaUploads: false,
  companionAuthorization: true,
  companionSync: true,
  fieldEncounterVerification: false,
};

export const XENOBIology_FEATURE_FLAGS: XenobiologyFeatureFlags = {
  enabled: true,
  navigation: true,
  publicCompendium: true,
  privateRecords: true,
  discoveryClaims: true,
  publicPublication: true,
  naming: true,
  media: false,
  companionAuth: true,
  fieldEncounters: false,
};

export function getXenobiologyCapabilities(): XenobiologyCapabilities {
  return XENOBIology_CAPABILITIES;
}

export function getXenobiologyFeatureFlags(): XenobiologyFeatureFlags {
  return XENOBIology_FEATURE_FLAGS;
}

export function getForgeTerminalStatuses(): XenobiologyTerminalStatus[] {
  const caps = getXenobiologyCapabilities();
  return [
    {
      id: "field-terminal",
      label: "Field Terminal",
      status: caps.fieldTerminal ? "available" : "disabled",
      detail: caps.fieldTerminal ? "ONLINE" : "OFFLINE",
    },
    {
      id: "private-records",
      label: "Private Field Records",
      status: caps.privateRecords ? "available" : "planned",
      detail: caps.privateRecords ? "ONLINE" : "PLANNED",
    },
    {
      id: "fingerprint-protocol",
      label: "Specimen Fingerprint Protocol",
      status: caps.fingerprintProtocol ? "available" : "planned",
      detail: caps.fingerprintProtocol ? "V1 READY" : "PLANNED",
    },
    {
      id: "synthesis-engine",
      label: "Synthesis Engine",
      status: caps.generationEngine ? "available" : "planned",
      detail: caps.generationEngine ? "ONLINE" : "PLANNED",
    },
    {
      id: "local-companion",
      label: "Local Companion",
      status: caps.companionAuthorization ? "beta" : "planned",
      detail: caps.companionAuthorization ? "BRIDGE ONLINE" : "IN DEVELOPMENT",
    },
    {
      id: "compendium-link",
      label: "Compendium Link",
      status: caps.publicCompendium ? "available" : "planned",
      detail: caps.publicCompendium ? "FOUNDATION ONLINE" : "PLANNED",
    },
    {
      id: "discovery-claims",
      label: "First-Discovery Registry",
      status: caps.discoveryClaims ? "available" : "planned",
      detail: caps.discoveryClaims ? "ONLINE" : "NOT YET ACTIVE",
    },
    {
      id: "compendium-publication",
      label: "Compendium Publication",
      status: caps.publicPublication ? "available" : "planned",
      detail: caps.publicPublication ? "ONLINE" : "NOT YET ACTIVE",
    },
    {
      id: "canonical-naming",
      label: "Canonical Naming",
      status: caps.naming ? "available" : "planned",
      detail: caps.naming ? "ONLINE" : "NOT YET ACTIVE",
    },
    {
      id: "media-archive",
      label: "Media Archive",
      status: "planned",
      detail: "NOT YET ACTIVE",
    },
    {
      id: "field-encounters",
      label: "Field Encounter Verification",
      status: caps.fieldEncounterVerification ? "beta" : "planned",
      detail: caps.fieldEncounterVerification ? "BETA" : "PLANNED",
    },
  ];
}

export function getPublicCapabilitiesPayload() {
  const caps = getXenobiologyCapabilities();
  const flags = getXenobiologyFeatureFlags();
  return {
    apiVersion: "1.0.0",
    identitySchemaVersions: ["xenobiology.identity.v1"] as const,
    fingerprintAlgorithm: "SHA-256",
    displayCodeFormat: "XB1-XXXX-XXXX-XXXX-XXXX",
    recipeSchemaVersions: ["xenobiology.recipe.v1"] as const,
    generatorVersions: ["xenobiology.generator.v1"] as const,
    generationIntentSchemaVersions: ["xenobiology.generation-intent.v1"] as const,
    syncProtocolVersions: ["xenobiology.sync.v1"] as const,
    companionAuthProtocol: "xenobiology.companion-auth.v1" as const,
    maxSyncPullBatch: 100,
    maxSyncPushBatch: 25,
    mobilePublication: false,
    mobileDiscoveryRegistration: false,
    mobileNaming: false,
    featureAvailability: caps,
    featureFlags: flags,
    supportedEntityTypes: ["fauna", "flora", "biome", "planet", "ecosystem", "clade"] as const,
    claimAvailability: caps.discoveryClaims,
    mediaAvailability: caps.mediaUploads,
    maintenance: false,
  };
}
