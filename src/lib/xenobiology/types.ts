export type XenobiologyEntityType =
  | "fauna"
  | "flora"
  | "biome"
  | "planet"
  | "ecosystem"
  | "clade";

export type XenobiologyVisibility = "private" | "unlisted" | "public";

export type XenobiologyDiscoverySource = "workshop" | "field_encounter";

export type XenobiologyCapabilityStatus =
  | "available"
  | "beta"
  | "planned"
  | "disabled";

export type XenobiologyIdentityKind =
  | "local_record_id"
  | "specimen_fingerprint"
  | "generation_recipe_hash"
  | "server_compendium_id";

export type XenobiologyCapabilities = {
  fieldTerminal: boolean;
  publicCompendium: boolean;
  privateRecords: boolean;
  fingerprintProtocol: boolean;
  discoveryClaims: boolean;
  publicPublication: boolean;
  naming: boolean;
  generationEngine: boolean;
  mediaUploads: boolean;
  companionAuthorization: boolean;
  companionSync: boolean;
  fieldEncounterVerification: boolean;
};

export type XenobiologyFeatureFlags = {
  enabled: boolean;
  navigation: boolean;
  publicCompendium: boolean;
  privateRecords: boolean;
  discoveryClaims: boolean;
  publicPublication: boolean;
  naming: boolean;
  media: boolean;
  companionAuth: boolean;
  fieldEncounters: boolean;
};

export type XenobiologyCategoryDefinition = {
  slug: XenobiologyEntityType;
  label: string;
  singularLabel: string;
  description: string;
  route: string;
  icon: string;
};

export type XenobiologyTerminalStatus = {
  id: string;
  label: string;
  status: XenobiologyCapabilityStatus;
  detail: string;
};
