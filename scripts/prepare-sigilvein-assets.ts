#!/usr/bin/env tsx
/**
 * Copies SIGILVEIN rune PNGs from source theme folders to public/assets.
 * Usage: npm run assets:sigilvein
 */
import fs from "node:fs";
import path from "node:path";
import {
  basenameToRuneSlug,
  normalizeRuneBasename,
  REQUIRED_RUNE_SLUGS,
  stripThemePrefix,
} from "../src/lib/arcane-tools/sigilvein/rune-slug-normalize";

const ROOT = process.cwd();

type ThemeAssetConfig = {
  slug: string;
  sourceDir: string;
  targetDir: string;
  filenamePrefix: string | null;
  placeholder?: boolean;
  strict?: boolean;
};

const SIGILVEIN_ASSET_THEMES: ThemeAssetConfig[] = [
  {
    slug: "eva-theme",
    sourceDir: "src/components/sigilvein_runes/eva_theme_runes",
    targetDir: "public/assets/arcane-tools/sigilvein/runes/eva-theme",
    filenamePrefix: null,
    strict: true,
  },
  {
    slug: "k0r3-v31ns",
    sourceDir: "src/components/sigilvein_runes/pomegranate_theme_runes",
    targetDir: "public/assets/arcane-tools/sigilvein/runes/k0r3-v31ns",
    filenamePrefix: "pomegranate",
    strict: true,
  },
  {
    slug: "black-clinic",
    sourceDir: "src/components/sigilvein_runes/black_clinic_theme_runes",
    targetDir: "public/assets/arcane-tools/sigilvein/runes/black-clinic",
    filenamePrefix: "blackclinic",
    placeholder: true,
  },
  {
    slug: "oracular-circuit",
    sourceDir: "src/components/sigilvein_runes/oracular_circuit_theme_runes",
    targetDir: "public/assets/arcane-tools/sigilvein/runes/oracular-circuit",
    filenamePrefix: "oracular",
    placeholder: true,
  },
  {
    slug: "daedalus-foundry",
    sourceDir: "src/components/sigilvein_runes/daedalus_foundry_theme_runes",
    targetDir: "public/assets/arcane-tools/sigilvein/runes/daedalus-foundry",
    filenamePrefix: "daedalus",
    placeholder: true,
  },
  {
    slug: "styx-rat",
    sourceDir: "src/components/sigilvein_runes/styx_rat_theme_runes",
    targetDir: "public/assets/arcane-tools/sigilvein/runes/styx-rat",
    filenamePrefix: "styxrat",
    placeholder: true,
  },
  {
    slug: "dead-index",
    sourceDir: "src/components/sigilvein_runes/dead_index_theme_runes",
    targetDir: "public/assets/arcane-tools/sigilvein/runes/dead-index",
    filenamePrefix: "deadindex",
    placeholder: true,
  },
  {
    slug: "underwatch",
    sourceDir: "src/components/sigilvein_runes/underwatch_theme_runes",
    targetDir: "public/assets/arcane-tools/sigilvein/runes/underwatch",
    filenamePrefix: "underwatch",
    placeholder: true,
  },
];

type ThemeReport = {
  slug: string;
  copied: number;
  normalized: { source: string; slug: string }[];
  missing: string[];
  unmapped: string[];
  placeholder: boolean;
};

function processTheme(config: ThemeAssetConfig): ThemeReport {
  const sourcePath = path.join(ROOT, config.sourceDir);
  const targetPath = path.join(ROOT, config.targetDir);
  const report: ThemeReport = {
    slug: config.slug,
    copied: 0,
    normalized: [],
    missing: [],
    unmapped: [],
    placeholder: Boolean(config.placeholder),
  };

  fs.mkdirSync(targetPath, { recursive: true });

  if (!fs.existsSync(sourcePath)) {
    if (config.placeholder) return report;
    console.error(`Source directory missing: ${sourcePath}`);
    report.missing = [...REQUIRED_RUNE_SLUGS];
    return report;
  }

  const files = fs.readdirSync(sourcePath).filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f));
  const slugSources = new Map<string, string>();

  for (const file of files) {
    let base = normalizeRuneBasename(file);
    if (config.filenamePrefix) {
      base = stripThemePrefix(base, config.filenamePrefix);
    }
    const slug = basenameToRuneSlug(base);
    if (!slug) {
      report.unmapped.push(file);
      continue;
    }
    const dest = path.join(targetPath, `${slug}.png`);
    fs.copyFileSync(path.join(sourcePath, file), dest);
    report.copied++;
    if (base !== slug) {
      report.normalized.push({ source: file, slug });
    }
    slugSources.set(slug, file);
  }

  if (config.strict) {
    report.missing = REQUIRED_RUNE_SLUGS.filter((s) => !slugSources.has(s));
  }

  return report;
}

function main() {
  const strictMode = process.argv.includes("--strict");
  console.log("SIGILVEIN asset check\n");

  const reports: ThemeReport[] = [];
  let strictFailures = 0;

  for (const config of SIGILVEIN_ASSET_THEMES) {
    const report = processTheme(config);
    reports.push(report);

    console.log(`Theme: ${config.slug}`);
    console.log(`  Source: ${config.sourceDir}`);
    console.log(`  Destination: ${config.targetDir}`);
    if (config.filenamePrefix) {
      console.log(`  Source prefix: ${config.filenamePrefix}`);
    }

    if (report.copied === 0 && config.placeholder) {
      console.log("  Placeholder — no assets yet");
      console.log("");
      continue;
    }

    console.log(`  Copied/verified ${report.copied} asset(s)`);

    if (report.normalized.length) {
      console.log("  Alternate names normalized:");
      for (const n of report.normalized) {
        console.log(`    ${n.source} → ${n.slug}.png`);
      }
    }

    if (report.missing.length) {
      console.log("  Missing runes:");
      for (const s of report.missing) console.log(`    - ${s}`);
      if (config.strict) strictFailures++;
    } else if (config.strict) {
      console.log("  All required rune assets present.");
    }

    if (report.unmapped.length) {
      console.log("  Extra / unmapped files:");
      for (const f of report.unmapped) console.log(`    - ${f}`);
      if (config.strict) strictFailures++;
    }

    console.log("");
  }

  const placeholders = reports.filter((r) => r.placeholder && r.copied === 0);
  if (placeholders.length) {
    console.log("Placeholder themes:");
    for (const p of placeholders) {
      console.log(`- ${p.slug}: no assets yet`);
    }
    console.log("");
  }

  if (strictFailures === 0) {
    console.log("All active rune themes ready.");
  } else {
    console.error(`${strictFailures} active theme(s) failed validation.`);
    if (strictMode) process.exit(1);
  }
}

main();
