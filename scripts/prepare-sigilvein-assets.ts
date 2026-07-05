#!/usr/bin/env tsx
/**
 * Copies EVA-theme rune PNGs from source to public/assets and validates all 24 slugs.
 * Usage: npm run assets:sigilvein
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, "src/components/sigilvein_runes/eva_theme_runes");
const TARGET_DIR = path.join(ROOT, "public/assets/arcane-tools/sigilvein/runes/eva-theme");

const REQUIRED_SLUGS = [
  "fehu", "uruz", "thurisaz", "ansuz", "raidho", "kenaz", "gebo", "wunjo",
  "hagalaz", "nauthiz", "isa", "jera", "eihwaz", "perthro", "algiz", "sowilo",
  "tiwaz", "berkano", "ehwaz", "mannaz", "laguz", "ingwaz", "dagaz", "othala",
] as const;

/** Map normalized basename (no ext) → canonical rune slug */
const BASENAME_TO_SLUG: Record<string, string> = {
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
  ehwaz: "ehwaz",
  enwaz: "ehwaz",
  mannaz: "mannaz",
  laguz: "laguz",
  ingwaz: "ingwaz",
  dagaz: "dagaz",
  othala: "othala",
  odal: "othala",
};

function normalizeBasename(filename: string): string {
  return path.basename(filename, path.extname(filename)).toLowerCase();
}

function main() {
  const strict = process.argv.includes("--strict");

  console.log("SIGILVEIN asset check");
  console.log(`Found source directory: ${SOURCE_DIR}`);

  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Source directory missing: ${SOURCE_DIR}`);
    process.exit(strict ? 1 : 0);
  }

  fs.mkdirSync(TARGET_DIR, { recursive: true });

  const files = fs.readdirSync(SOURCE_DIR).filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f));
  const mapped: { source: string; slug: string; dest: string }[] = [];
  const unmapped: string[] = [];
  const slugSources = new Map<string, string>();

  for (const file of files) {
    const base = normalizeBasename(file);
    const slug = BASENAME_TO_SLUG[base];
    if (!slug) {
      unmapped.push(file);
      continue;
    }
    const dest = path.join(TARGET_DIR, `${slug}.png`);
    const src = path.join(SOURCE_DIR, file);
    fs.copyFileSync(src, dest);
    mapped.push({ source: file, slug, dest: `public/assets/arcane-tools/sigilvein/runes/eva-theme/${slug}.png` });
    slugSources.set(slug, file);
  }

  console.log(`\nMapped ${mapped.length} source file(s):`);
  for (const m of mapped.sort((a, b) => a.slug.localeCompare(b.slug))) {
    console.log(`  ${m.source} → ${m.dest}`);
  }

  const missing = REQUIRED_SLUGS.filter((s) => !slugSources.has(s));
  if (missing.length) {
    console.log("\nMissing rune assets:");
    for (const s of missing) console.log(`  - ${s}`);
  } else {
    console.log("\nAll required rune assets present.");
  }

  if (unmapped.length) {
    console.log("\nExtra / unmapped files:");
    for (const f of unmapped) console.log(`  - ${f}`);
  }

  console.log(`\nCopied to: public/assets/arcane-tools/sigilvein/runes/eva-theme/`);

  if (strict && missing.length) {
    process.exit(1);
  }
}

main();
