import type { CirceColorTraits } from "@/lib/circe/types";

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return { r, g, b };
}

export function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : delta / max;
  const v = max;
  return { h, s, v };
}

function deriveColorFamily(hue: number, saturation: number): string {
  if (saturation < 0.15) return "gray";
  const h = ((hue % 360) + 360) % 360;
  if (h <= 15 || h >= 345) return "red";
  if (h < 45) return "orange";
  if (h < 70) return "yellow";
  if (h < 160) return "green";
  if (h < 200) return "cyan";
  if (h < 260) return "blue";
  if (h < 290) return "purple";
  return "pink";
}

function deriveTemperature(family: string, saturation: number): string {
  if (family === "gray" || saturation < 0.15) return "neutral";
  if (["red", "orange", "yellow", "pink"].includes(family)) return "warm";
  return "cool";
}

function deriveBrightnessLabel(value: number): string {
  if (value < 0.25) return "dark";
  if (value < 0.5) return "dim";
  if (value < 0.75) return "balanced";
  return "bright";
}

function deriveSaturationLabel(saturation: number): string {
  if (saturation < 0.25) return "muted";
  if (saturation < 0.65) return "soft";
  return "vivid";
}

export function deriveColorTraits(hex: string): CirceColorTraits | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const { h, s, v } = rgbToHsv(rgb.r, rgb.g, rgb.b);
  const colorFamily = deriveColorFamily(h, s);
  return {
    hue: clamp(h, 0, 360),
    saturation: clamp(s, 0, 1),
    value: clamp(v, 0, 1),
    colorFamily,
    colorTemperature: deriveTemperature(colorFamily, s),
    brightnessLabel: deriveBrightnessLabel(v),
    saturationLabel: deriveSaturationLabel(s),
  };
}

export function formatColorObservation(traits: CirceColorTraits): string {
  const temp =
    traits.colorTemperature === "neutral"
      ? "neutral-toned"
      : `${traits.colorTemperature}`;
  return `This color is ${temp} and ${traits.brightnessLabel}. Only you decide what it means.`;
}

export function normalizeHexInput(input: string): string | null {
  const trimmed = input.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  const rgb = hexToRgb(withHash);
  if (!rgb) return null;
  return `#${[rgb.r, rgb.g, rgb.b]
    .map((c) => c.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}
