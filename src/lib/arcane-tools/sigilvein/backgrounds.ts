import type { SigilveinCastingBackground } from "@/lib/arcane-tools/sigilvein/types";
import { resolveSigilveinBackgroundAsset } from "@/lib/arcane-tools/sigilvein/background-assets";

export const SIGILVEIN_BUILTIN_BACKGROUNDS: SigilveinCastingBackground[] = [
  {
    id: "bg-black-glass-terminal",
    slug: "black-glass-terminal",
    name: "Black Glass Terminal",
    type: "built-in",
    overlayClass: "sigilvein-bg-black-glass-terminal",
    isDefault: true,
  },
  {
    id: "bg-bone-stone-table",
    slug: "bone-stone-table",
    name: "Bone Stone Table",
    type: "built-in",
    overlayClass: "sigilvein-bg-bone-stone-table",
  },
  {
    id: "bg-oracle-violet-grid",
    slug: "oracle-violet-grid",
    name: "Oracular Violet Grid",
    type: "built-in",
    overlayClass: "sigilvein-bg-oracle-violet-grid",
  },
  {
    id: "bg-black-clinic-green-mat",
    slug: "black-clinic-green-mat",
    name: "Black Clinic Green Mat",
    type: "built-in",
    overlayClass: "sigilvein-bg-black-clinic-green-mat",
  },
  {
    id: "bg-foundry-bronze-slab",
    slug: "foundry-bronze-slab",
    name: "Foundry Bronze Slab",
    type: "built-in",
    overlayClass: "sigilvein-bg-foundry-bronze-slab",
  },
  {
    id: "bg-styx-rat-graffiti-table",
    slug: "styx-rat-graffiti-table",
    name: "Styx Rat Graffiti Table",
    type: "built-in",
    overlayClass: "sigilvein-bg-styx-rat-graffiti-table",
  },
  {
    id: "bg-dead-index-archive-cloth",
    slug: "dead-index-archive-cloth",
    name: "Dead Index Archive Cloth",
    type: "built-in",
    overlayClass: "sigilvein-bg-dead-index-archive-cloth",
  },
  {
    id: "bg-solid-low-stim",
    slug: "solid-low-stim",
    name: "Solid Low-Stimulation",
    type: "solid",
    color: "hsl(0 0% 8%)",
    overlayClass: "sigilvein-bg-solid",
  },
];

export const SIGILVEIN_BACKGROUND_BY_SLUG = Object.fromEntries(
  SIGILVEIN_BUILTIN_BACKGROUNDS.map((b) => [b.slug, b]),
);

export function resolveCastingBackground(
  backgroundSlug: string,
  customUrl?: string,
  customDataUrl?: string,
): SigilveinCastingBackground {
  if (backgroundSlug === "custom-url" && customUrl?.trim()) {
    return {
      id: "bg-custom-url",
      slug: "custom-url",
      name: "Custom Image URL",
      type: "user-upload",
      imageUrl: customUrl.trim(),
      overlayClass: "sigilvein-bg-custom",
    };
  }
  if (backgroundSlug === "custom-upload" && customDataUrl) {
    return {
      id: "bg-custom-upload",
      slug: "custom-upload",
      name: "Uploaded Background",
      type: "user-upload",
      imageUrl: customDataUrl,
      overlayClass: "sigilvein-bg-custom",
    };
  }
  const assetBg = resolveSigilveinBackgroundAsset(backgroundSlug);
  if (assetBg) return assetBg;
  return (
    SIGILVEIN_BACKGROUND_BY_SLUG[backgroundSlug] ??
    SIGILVEIN_BUILTIN_BACKGROUNDS.find((b) => b.isDefault)!
  );
}

/** Resolve slug or custom URL to a casting background descriptor */
export function resolveSigilveinBackground(
  slugOrUrl?: string,
  customUrl?: string,
  customDataUrl?: string,
): SigilveinCastingBackground | null {
  if (!slugOrUrl) return null;
  return resolveCastingBackground(slugOrUrl, customUrl, customDataUrl);
}
