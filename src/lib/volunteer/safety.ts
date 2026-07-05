const BLOCKED_PATTERNS = [
  /\b(doxx|doxing|stalk|surveillance|track\s+someone)\b/i,
  /\b(weapon|gun|ammo|explosive|combat\s+procurement)\b/i,
  /\b(credential|password|api\s*key|private\s*key|token\s*share)\b/i,
  /\b(illegal\s+hack|exploit\s+help|bypass\s+paywall|evade\s+law)\b/i,
  /\b(whatsapp|telegram|signal\s+me\s+at|call\s+me|text\s+me|phone\s*#)\b/i,
  /\b@[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i,
  /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/,
];

export function volunteerContentSafetyCheck(text: string): string | null {
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(text)) {
      return "This content may include unsafe or private contact details. Remove phone numbers, emails, credentials, surveillance, or harmful requests.";
    }
  }
  return null;
}

export function listingRequiresReview(input: {
  visibility: string;
  safeExternalUrl?: string | null;
  listingType: string;
  locationMode: string;
}): boolean {
  if (input.visibility === "PUBLIC") return true;
  if (input.safeExternalUrl) return true;
  if (input.listingType === "REQUEST") return true;
  if (input.locationMode === "LOCAL_UNSPECIFIED" || input.locationMode === "HYBRID_UNSPECIFIED") {
    return true;
  }
  return false;
}
