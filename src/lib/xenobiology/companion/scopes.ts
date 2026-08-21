export const COMPANION_SCOPE_DEFINITIONS = {
  "xenobiology:records:read": "Read private Xenobiology field records",
  "xenobiology:records:write": "Synchronize private Xenobiology field records",
  "xenobiology:generation:verify": "Verify generator compatibility",
} as const;

export type CompanionScope = keyof typeof COMPANION_SCOPE_DEFINITIONS;

export const ALL_COMPANION_SCOPES = Object.keys(COMPANION_SCOPE_DEFINITIONS) as CompanionScope[];

export const DEFAULT_COMPANION_SCOPES: CompanionScope[] = [...ALL_COMPANION_SCOPES];

export function parseRequestedScopes(scopeParam: string | null | undefined): CompanionScope[] | null {
  if (!scopeParam?.trim()) return [...DEFAULT_COMPANION_SCOPES];
  const requested = scopeParam.trim().split(/\s+/).filter(Boolean);
  if (!requested.length) return [...DEFAULT_COMPANION_SCOPES];
  for (const scope of requested) {
    if (!(scope in COMPANION_SCOPE_DEFINITIONS)) return null;
  }
  return requested as CompanionScope[];
}

export function scopesInclude(granted: string[], required: CompanionScope): boolean {
  return granted.includes(required);
}
