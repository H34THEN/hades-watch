export type XenobiologyNamingPublicState = "unnamed" | "pending_review" | "named";

export type NamingCollisionMatch = {
  registryEntryId: string;
  fullFingerprint: string;
  displayFingerprint: string;
  canonicalCommonName: string | null;
  entityType: string;
};

export type PublicCanonicalName = {
  commonName: string | null;
  scientificName: string | null;
  pronunciation: string | null;
  publicState: XenobiologyNamingPublicState;
  updatedAt: Date | null;
};

export type PublicNameHistoryEntry = {
  id: string;
  commonName: string;
  scientificName: string | null;
  pronunciation: string | null;
  effectiveAt: Date;
  supersededAt: Date | null;
};

export const XENO_NAME_REPORT_TARGET = "xenobiology_canonical_name";

export const NAMING_REJECTION_LABELS: Record<string, string> = {
  inappropriate_content: "Inappropriate content",
  misleading_or_impersonating: "Misleading or impersonating",
  reserved_terminology: "Reserved terminology",
  confusing_duplicate: "Confusing duplicate",
  formatting_or_quality: "Formatting or quality",
  rights_concern: "Rights concern",
  lore_conflict: "Lore conflict",
  other: "Other",
};
