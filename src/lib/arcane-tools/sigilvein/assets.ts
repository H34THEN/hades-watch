import { SIGILVEIN_RUNES } from "@/lib/arcane-tools/sigilvein/runes";

export type SigilveinRuneIconSize = 48 | 96 | 144 | 256 | 512;

export type SigilveinRuneAssetTheme = "eva-theme";

export type SigilveinRuneAsset = {
  slug: string;
  runeName: string;
  glyph: string;
  alt: string;
  theme: SigilveinRuneAssetTheme;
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

export const SIGILVEIN_RUNE_THEME: SigilveinRuneAssetTheme = "eva-theme";

export const SIGILVEIN_RUNE_PUBLIC_BASE = "/assets/arcane-tools/sigilvein/runes/eva-theme";

export const REQUIRED_RUNE_SLUGS = [
  "fehu", "uruz", "thurisaz", "ansuz", "raidho", "kenaz", "gebo", "wunjo",
  "hagalaz", "nauthiz", "isa", "jera", "eihwaz", "perthro", "algiz", "sowilo",
  "tiwaz", "berkano", "ehwaz", "mannaz", "laguz", "ingwaz", "dagaz", "othala",
] as const;

function publicPathForSlug(slug: string): string {
  return `${SIGILVEIN_RUNE_PUBLIC_BASE}/${slug}.png`;
}

function buildAssetFromRune(slug: string): SigilveinRuneAsset | null {
  const rune = SIGILVEIN_RUNES.find((r) => r.slug === slug);
  if (!rune) return null;
  const publicPath = publicPathForSlug(slug);
  return {
    slug,
    runeName: rune.runeName,
    glyph: rune.unicodeGlyph,
    alt: rune.alt || `Rune ${rune.runeName}, SIGILVEIN glyph icon`,
    theme: SIGILVEIN_RUNE_THEME,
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

export const SIGILVEIN_RUNE_ASSETS: Record<string, SigilveinRuneAsset> = Object.fromEntries(
  REQUIRED_RUNE_SLUGS.map((slug) => {
    const asset = buildAssetFromRune(slug)!;
    return [slug, asset];
  }),
);

export function getSigilveinRuneAsset(slug: string): SigilveinRuneAsset | null {
  return SIGILVEIN_RUNE_ASSETS[slug] ?? null;
}

export function getSigilveinRuneImagePath(slug: string, size?: SigilveinRuneIconSize): string | null {
  const asset = getSigilveinRuneAsset(slug);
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

export function getSigilveinRuneAlt(slug: string): string {
  return getSigilveinRuneAsset(slug)?.alt ?? `Rune ${slug}, SIGILVEIN glyph icon`;
}

export function hasSigilveinRuneImage(slug: string): boolean {
  return Boolean(getSigilveinRuneAsset(slug)?.hasCustomImage);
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

/** @deprecated use getSigilveinRuneImagePath */
export function runeAssetPath(slug: string): string {
  return getSigilveinRuneImagePath(slug) ?? `${SIGILVEIN_RUNE_PUBLIC_BASE}/${slug}.png`;
}

export { REQUIRED_RUNE_SLUGS as RUNE_SLUGS };
