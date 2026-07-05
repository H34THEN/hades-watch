import { SIGILVEIN_ASSET_BASE } from "@/lib/arcane-tools/sigilvein/types";
import type { SigilveinRuneAsset } from "@/lib/arcane-tools/sigilvein/types";

export type RuneIconSize = 48 | 96 | 144 | 256 | 512;

const RUNE_SLUGS = [
  "fehu", "uruz", "thurisaz", "ansuz", "raidho", "kenaz", "gebo", "wunjo",
  "hagalaz", "nauthiz", "isa", "jera", "eihwaz", "perthro", "algiz", "sowilo",
  "tiwaz", "berkano", "ehwaz", "mannaz", "laguz", "ingwaz", "dagaz", "othala",
] as const;

export function runeAssetPath(slug: string): string {
  return `${SIGILVEIN_ASSET_BASE}/${slug}.png`;
}

export function buildRuneAsset(slug: string, fallbackGlyph: string, runeName: string): SigilveinRuneAsset {
  const sourcePath = runeAssetPath(slug);
  return {
    slug,
    sourcePath,
    fallbackGlyph,
    alt: `Rune ${runeName}, SIGILVEIN glyph icon`,
    sizes: {
      xs48: sourcePath,
      sm96: sourcePath,
      md144: sourcePath,
      lg256: sourcePath,
      original512: sourcePath,
    },
    hasCustomImage: false,
  };
}

export function sizeToPixels(size: RuneIconSize): number {
  return size;
}

export function sizeToClass(size: RuneIconSize): string {
  const map: Record<RuneIconSize, string> = {
    48: "h-12 w-12",
    96: "h-24 w-24",
    144: "h-36 w-36",
    256: "h-64 w-64",
    512: "h-[32rem] w-[32rem]",
  };
  return map[size];
}

export { RUNE_SLUGS };
