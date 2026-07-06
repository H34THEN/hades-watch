import { SIGILVEIN_RUNES } from "@/lib/arcane-tools/sigilvein/runes";
import { REQUIRED_RUNE_SLUGS } from "@/lib/arcane-tools/sigilvein/rune-slug-normalize";
import {
  SIGILVEIN_DEFAULT_THEME_SLUG,
  SIGILVEIN_THEME_BY_SLUG,
  type SigilveinRuneTheme,
} from "@/lib/arcane-tools/sigilvein/themes";

export type SigilveinRuneIconSize = 48 | 96 | 144 | 256 | 512;

export type SigilveinRuneAsset = {
  slug: string;
  runeName: string;
  glyph: string;
  alt: string;
  theme: string;
  sourceSize: 512;
  publicPath: string;
  sizes: {
    xs48: string;
    sm96: string;
    md144: string;
    lg256: string;
    original512: string;
  };
  hasCustomImage: boolean;
};

export { REQUIRED_RUNE_SLUGS, REQUIRED_RUNE_SLUGS as RUNE_SLUGS };

/** @deprecated use theme-aware getSigilveinRuneImagePath */
export const SIGILVEIN_RUNE_PUBLIC_BASE = "/assets/arcane-tools/sigilvein/runes/eva-theme";

/** @deprecated use SIGILVEIN_DEFAULT_THEME_SLUG */
export const SIGILVEIN_RUNE_THEME = SIGILVEIN_DEFAULT_THEME_SLUG;

/** @deprecated theme-aware paths via getSigilveinRuneImagePath */
export const SIGILVEIN_ASSET_BASE = SIGILVEIN_RUNE_PUBLIC_BASE;

function publicPathForThemeSlug(themeSlug: string, runeSlug: string): string {
  const theme = SIGILVEIN_THEME_BY_SLUG[themeSlug];
  const base = theme?.publicDir ?? SIGILVEIN_THEME_BY_SLUG[SIGILVEIN_DEFAULT_THEME_SLUG].publicDir;
  return `${base}/${runeSlug}.png`;
}

function buildAssetFromRune(slug: string, themeSlug: string): SigilveinRuneAsset | null {
  const rune = SIGILVEIN_RUNES.find((r) => r.slug === slug);
  if (!rune) return null;
  const theme = SIGILVEIN_THEME_BY_SLUG[themeSlug];
  const publicPath = publicPathForThemeSlug(themeSlug, slug);
  const displayName = theme?.displayName ?? themeSlug;
  return {
    slug,
    runeName: rune.runeName,
    glyph: rune.unicodeGlyph,
    alt: `Rune ${rune.runeName}, ${displayName} SIGILVEIN glyph icon`,
    theme: themeSlug,
    sourceSize: 512,
    publicPath,
    sizes: {
      xs48: publicPath,
      sm96: publicPath,
      md144: publicPath,
      lg256: publicPath,
      original512: publicPath,
    },
    hasCustomImage: true,
  };
}

export function getSigilveinThemeAssets(themeSlug: string): SigilveinRuneAsset[] {
  return REQUIRED_RUNE_SLUGS.map((slug) => buildAssetFromRune(slug, themeSlug)).filter(
    (a): a is SigilveinRuneAsset => a !== null,
  );
}

export function getSigilveinRuneAsset(slug: string, themeSlug?: string): SigilveinRuneAsset | null {
  return buildAssetFromRune(slug, themeSlug ?? SIGILVEIN_DEFAULT_THEME_SLUG);
}

export function getSigilveinRuneImagePath(
  slug: string,
  size?: SigilveinRuneIconSize,
  themeSlug?: string,
): string | null {
  const asset = getSigilveinRuneAsset(slug, themeSlug);
  if (!asset) return null;
  if (!size) return asset.publicPath;
  const map: Record<SigilveinRuneIconSize, string> = {
    48: asset.sizes.xs48,
    96: asset.sizes.sm96,
    144: asset.sizes.md144,
    256: asset.sizes.lg256,
    512: asset.sizes.original512,
  };
  return map[size];
}

/** Resolve image path with EVA fallback chain for missing theme assets at runtime */
export function resolveSigilveinRuneImagePath(
  slug: string,
  size?: SigilveinRuneIconSize,
  preferredTheme?: string,
): { path: string | null; resolvedTheme: string; usedFallback: boolean } {
  const primary = preferredTheme ?? SIGILVEIN_DEFAULT_THEME_SLUG;
  const primaryPath = getSigilveinRuneImagePath(slug, size, primary);
  if (primary === SIGILVEIN_DEFAULT_THEME_SLUG || primaryPath) {
    return { path: primaryPath, resolvedTheme: primary, usedFallback: false };
  }
  const fallbackPath = getSigilveinRuneImagePath(slug, size, SIGILVEIN_DEFAULT_THEME_SLUG);
  return {
    path: fallbackPath,
    resolvedTheme: SIGILVEIN_DEFAULT_THEME_SLUG,
    usedFallback: true,
  };
}

export function getSigilveinRuneAlt(slug: string, themeSlug?: string): string {
  return getSigilveinRuneAsset(slug, themeSlug)?.alt ?? `Rune ${slug}, SIGILVEIN glyph icon`;
}

export function hasSigilveinRuneImage(slug: string, themeSlug?: string): boolean {
  return Boolean(getSigilveinRuneAsset(slug, themeSlug)?.hasCustomImage);
}

export function sizeToPixels(size: SigilveinRuneIconSize): number {
  return size;
}

export type SigilveinRuneIconVariant = "chip" | "grid" | "cast" | "detail" | "pouch" | "spread";

export function variantToSize(variant?: SigilveinRuneIconVariant): SigilveinRuneIconSize {
  switch (variant) {
    case "chip":
      return 48;
    case "grid":
    case "pouch":
      return 96;
    case "cast":
    case "spread":
      return 144;
    case "detail":
      return 256;
    default:
      return 96;
  }
}

/** @deprecated use getSigilveinRuneImagePath with theme */
export function runeAssetPath(slug: string): string {
  return getSigilveinRuneImagePath(slug) ?? `${SIGILVEIN_RUNE_PUBLIC_BASE}/${slug}.png`;
}

export type { SigilveinRuneTheme };
