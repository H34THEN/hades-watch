import type { SigilveinCastingBackground } from "@/lib/arcane-tools/sigilvein/types";
import { SIGILVEIN_BACKGROUND_ASSETS } from "@/lib/arcane-tools/sigilvein/background-assets.generated";

export type SigilveinBackgroundAsset = {
  slug: string;
  displayName: string;
  sourceFilename?: string;
  publicPath: string;
  type: "built-in" | "asset" | "custom-url" | "local-upload";
  credit?: string;
};

export function getSigilveinBackgroundAssets(): SigilveinBackgroundAsset[] {
  return SIGILVEIN_BACKGROUND_ASSETS.map((a) => ({
    slug: a.slug,
    displayName: a.displayName,
    sourceFilename: a.sourceFilename,
    publicPath: a.publicPath,
    type: "asset",
  }));
}

export function getSigilveinBackgroundBySlug(slug: string): SigilveinBackgroundAsset | null {
  return getSigilveinBackgroundAssets().find((a) => a.slug === slug) ?? null;
}

export function assetBackgroundToCastingBackground(
  asset: SigilveinBackgroundAsset,
): SigilveinCastingBackground {
  return {
    id: `bg-asset-${asset.slug}`,
    slug: asset.slug,
    name: asset.displayName,
    type: "asset",
    imageUrl: asset.publicPath,
    overlayClass: "sigilvein-bg-custom",
  };
}

export function resolveSigilveinBackgroundAsset(slug: string): SigilveinCastingBackground | null {
  const asset = getSigilveinBackgroundBySlug(slug);
  if (!asset) return null;
  return assetBackgroundToCastingBackground(asset);
}
