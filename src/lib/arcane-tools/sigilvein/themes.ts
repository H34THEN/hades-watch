export type SigilveinRuneThemeAvailability =
  | "default"
  | "public"
  | "unlockable"
  | "admin_only"
  | "placeholder";

export type SigilveinRuneTheme = {
  slug: string;
  displayName: string;
  description: string;
  availability: SigilveinRuneThemeAvailability;
  sourceDir?: string;
  publicDir: string;
  filenamePrefix?: string;
  requiredRuneCount: number;
  unlockCode?: string;
  rewardType?: "rune_theme";
  previewRuneSlug: string;
  /** When true, every user can select this theme without unlock records. */
  unlockedByDefault?: boolean;
  colorTokens: {
    primary: string;
    secondary?: string;
    accent?: string;
    background?: string;
  };
  emptyStateCopy?: string;
  placeholder?: boolean;
};

export const SIGILVEIN_DEFAULT_THEME_SLUG = "eva-theme";

export const SIGILVEIN_RUNE_THEMES: SigilveinRuneTheme[] = [
  {
    slug: "eva-theme",
    displayName: "EVA Theme",
    description: "Default transparent SIGILVEIN rune skin — available to all operatives.",
    availability: "default",
    sourceDir: "src/components/sigilvein_runes/eva_theme_runes",
    publicDir: "/assets/arcane-tools/sigilvein/runes/eva-theme",
    requiredRuneCount: 24,
    previewRuneSlug: "fehu",
    unlockedByDefault: true,
    colorTokens: { primary: "#8b5cf6", secondary: "#1e1b4b", accent: "#c4b5fd" },
  },
  {
    slug: "k0r3-v31ns",
    displayName: "K0R3_V31NS",
    description:
      "A pomegranate-red SIGILVEIN rune skin threaded through Hades Watch core signal veins.",
    availability: "public",
    sourceDir: "src/components/sigilvein_runes/pomegranate_theme_runes",
    publicDir: "/assets/arcane-tools/sigilvein/runes/k0r3-v31ns",
    filenamePrefix: "pomegranate",
    requiredRuneCount: 24,
    unlockCode: "sigilvein.theme.k0r3-v31ns",
    rewardType: "rune_theme",
    previewRuneSlug: "ansuz",
    unlockedByDefault: true,
    colorTokens: { primary: "#9f1239", secondary: "#450a0a", accent: "#fb7185", background: "#0a0a0a" },
  },
  {
    slug: "black-clinic",
    displayName: "Black Clinic",
    description: "Future rune skin — Asclepian Veil adjacent clinical signal archive.",
    availability: "placeholder",
    sourceDir: "src/components/sigilvein_runes/black_clinic_theme_runes",
    publicDir: "/assets/arcane-tools/sigilvein/runes/black-clinic",
    filenamePrefix: "blackclinic",
    requiredRuneCount: 24,
    unlockCode: "sigilvein.theme.black-clinic",
    rewardType: "rune_theme",
    previewRuneSlug: "fehu",
    colorTokens: { primary: "#64748b", secondary: "#0f172a" },
    placeholder: true,
  },
  {
    slug: "oracular-circuit",
    displayName: "Oracular Circuit",
    description: "Future rune skin — oracle circuitry and signal relay aesthetics.",
    availability: "placeholder",
    sourceDir: "src/components/sigilvein_runes/oracular_circuit_theme_runes",
    publicDir: "/assets/arcane-tools/sigilvein/runes/oracular-circuit",
    filenamePrefix: "oracular",
    requiredRuneCount: 24,
    unlockCode: "sigilvein.theme.oracular-circuit",
    rewardType: "rune_theme",
    previewRuneSlug: "fehu",
    colorTokens: { primary: "#06b6d4", secondary: "#083344" },
    placeholder: true,
  },
  {
    slug: "daedalus-foundry",
    displayName: "Daedalus Foundry",
    description: "Future rune skin — forge-lit myth-tech rune plates.",
    availability: "placeholder",
    sourceDir: "src/components/sigilvein_runes/daedalus_foundry_theme_runes",
    publicDir: "/assets/arcane-tools/sigilvein/runes/daedalus-foundry",
    filenamePrefix: "daedalus",
    requiredRuneCount: 24,
    unlockCode: "sigilvein.theme.daedalus-foundry",
    rewardType: "rune_theme",
    previewRuneSlug: "fehu",
    colorTokens: { primary: "#d97706", secondary: "#451a03" },
    placeholder: true,
  },
  {
    slug: "styx-rat",
    displayName: "Styx Rat",
    description: "Future rune skin — underworld courier signal graffiti.",
    availability: "placeholder",
    sourceDir: "src/components/sigilvein_runes/styx_rat_theme_runes",
    publicDir: "/assets/arcane-tools/sigilvein/runes/styx-rat",
    filenamePrefix: "styxrat",
    requiredRuneCount: 24,
    unlockCode: "sigilvein.theme.styx-rat",
    rewardType: "rune_theme",
    previewRuneSlug: "fehu",
    colorTokens: { primary: "#84cc16", secondary: "#1a2e05" },
    placeholder: true,
  },
  {
    slug: "dead-index",
    displayName: "Dead Index",
    description: "Future rune skin — Dead Index witness archive marks.",
    availability: "placeholder",
    sourceDir: "src/components/sigilvein_runes/dead_index_theme_runes",
    publicDir: "/assets/arcane-tools/sigilvein/runes/dead-index",
    filenamePrefix: "deadindex",
    requiredRuneCount: 24,
    unlockCode: "sigilvein.theme.dead-index",
    rewardType: "rune_theme",
    previewRuneSlug: "fehu",
    colorTokens: { primary: "#a855f7", secondary: "#3b0764" },
    placeholder: true,
  },
  {
    slug: "underwatch",
    displayName: "Underwatch",
    description: "Future rune skin — core Underwatch operative signal plate.",
    availability: "placeholder",
    sourceDir: "src/components/sigilvein_runes/underwatch_theme_runes",
    publicDir: "/assets/arcane-tools/sigilvein/runes/underwatch",
    filenamePrefix: "underwatch",
    requiredRuneCount: 24,
    unlockCode: "sigilvein.theme.underwatch",
    rewardType: "rune_theme",
    previewRuneSlug: "fehu",
    colorTokens: { primary: "#6366f1", secondary: "#1e1b4b" },
    placeholder: true,
  },
];

export const SIGILVEIN_THEME_BY_SLUG = Object.fromEntries(
  SIGILVEIN_RUNE_THEMES.map((t) => [t.slug, t]),
) as Record<string, SigilveinRuneTheme>;

export function isSigilveinThemeSelectable(
  theme: SigilveinRuneTheme,
  unlockedKeys: string[],
): boolean {
  if (theme.unlockedByDefault || theme.availability === "default" || theme.availability === "public") {
    return true;
  }
  if (theme.availability === "placeholder" || theme.availability === "admin_only") return false;
  if (theme.availability === "unlockable" && theme.unlockCode) {
    return unlockedKeys.includes(theme.unlockCode);
  }
  return false;
}

export function resolveSigilveinRuneTheme(
  userPreferredTheme: string | null | undefined,
  userUnlockedKeys: string[],
): string {
  const preferred = userPreferredTheme ?? SIGILVEIN_DEFAULT_THEME_SLUG;
  const theme = SIGILVEIN_THEME_BY_SLUG[preferred];
  if (!theme) return SIGILVEIN_DEFAULT_THEME_SLUG;
  if (isSigilveinThemeSelectable(theme, userUnlockedKeys)) return theme.slug;
  return SIGILVEIN_DEFAULT_THEME_SLUG;
}

export function getSelectableSigilveinThemes(unlockedKeys: string[]): SigilveinRuneTheme[] {
  return SIGILVEIN_RUNE_THEMES.filter((t) => isSigilveinThemeSelectable(t, unlockedKeys));
}

export function getVisibleSigilveinThemes(unlockedKeys: string[], includePlaceholders = false): SigilveinRuneTheme[] {
  return SIGILVEIN_RUNE_THEMES.filter((t) => {
    if (t.availability === "placeholder") return includePlaceholders;
    if (t.availability === "admin_only") return false;
    if (t.unlockedByDefault || t.availability === "default" || t.availability === "public") return true;
    return t.availability === "unlockable";
  });
}

export function getSigilveinRuneAssetPath(themeSlug: string, runeSlug: string): string {
  const theme = SIGILVEIN_THEME_BY_SLUG[themeSlug];
  const base = theme?.publicDir ?? SIGILVEIN_THEME_BY_SLUG[SIGILVEIN_DEFAULT_THEME_SLUG].publicDir;
  return `${base}/${runeSlug}.png`;
}

export function themeUnlockKeyToSlug(unlockKey: string): string | null {
  const theme = SIGILVEIN_RUNE_THEMES.find((t) => t.unlockCode === unlockKey);
  return theme?.slug ?? null;
}

export function themeSlugToUnlockKey(slug: string): string | null {
  return SIGILVEIN_THEME_BY_SLUG[slug]?.unlockCode ?? null;
}
