/** Map normalized basename (no ext, no theme prefix) → canonical rune slug */
export const RUNE_BASENAME_TO_SLUG: Record<string, string> = {
  fehu: "fehu",
  uruz: "uruz",
  thurisaz: "thurisaz",
  ansuz: "ansuz",
  raidho: "raidho",
  kenaz: "kenaz",
  kaunaz: "kenaz",
  gebo: "gebo",
  gero: "gebo",
  wunjo: "wunjo",
  wunju: "wunjo",
  hagalaz: "hagalaz",
  nauthiz: "nauthiz",
  naudiz: "nauthiz",
  isa: "isa",
  jera: "jera",
  jara: "jera",
  eihwaz: "eihwaz",
  perthro: "perthro",
  perthu: "perthro",
  pertho: "perthro",
  algiz: "algiz",
  algez: "algiz",
  sowilo: "sowilo",
  sowulo: "sowilo",
  tiwaz: "tiwaz",
  teiwaz: "tiwaz",
  berkano: "berkano",
  berkana: "berkano",
  brekana: "berkano",
  ehwaz: "ehwaz",
  enwaz: "ehwaz",
  mannaz: "mannaz",
  laguz: "laguz",
  ingwaz: "ingwaz",
  dagaz: "dagaz",
  othala: "othala",
  odal: "othala",
};

export const REQUIRED_RUNE_SLUGS = [
  "fehu", "uruz", "thurisaz", "ansuz", "raidho", "kenaz", "gebo", "wunjo",
  "hagalaz", "nauthiz", "isa", "jera", "eihwaz", "perthro", "algiz", "sowilo",
  "tiwaz", "berkano", "ehwaz", "mannaz", "laguz", "ingwaz", "dagaz", "othala",
] as const;

export type RequiredRuneSlug = (typeof REQUIRED_RUNE_SLUGS)[number];

export function normalizeRuneBasename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").toLowerCase();
  return base;
}

export function basenameToRuneSlug(basename: string): string | null {
  const normalized = basename.toLowerCase();
  return RUNE_BASENAME_TO_SLUG[normalized] ?? null;
}

export function stripThemePrefix(basename: string, prefix: string): string {
  const lower = basename.toLowerCase();
  const p = prefix.toLowerCase();
  if (lower.startsWith(`${p}_`)) return lower.slice(p.length + 1);
  if (lower.startsWith(p)) return lower.slice(p.length).replace(/^_/, "");
  return lower;
}
