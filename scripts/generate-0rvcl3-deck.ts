/**
 * Generates src/lib/arcane-tools/0rvcl3-deck.generated.ts from docs/arcane-tools/0RVCL3_TAROT_DECK.md
 * Run: npm run generate:0rvcl3-deck
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MD_PATH = path.join(ROOT, "docs/arcane-tools/0RVCL3_TAROT_DECK.md");
const OUT_PATH = path.join(ROOT, "src/lib/arcane-tools/0rvcl3-deck.generated.ts");

const ROMAN_TO_NUM: Record<string, number> = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
  VI: 6,
  VII: 7,
  VIII: 8,
  IX: 9,
  X: 10,
  XI: 11,
  XII: 12,
  XIII: 13,
  XIV: 14,
  XV: 15,
  XVI: 16,
  XVII: 17,
  XVIII: 18,
  XIX: 19,
  XX: 20,
  XXI: 21,
};

const RANK_SLUG: Record<string, string> = {
  Ace: "ace",
  Two: "two",
  Three: "three",
  Four: "four",
  Five: "five",
  Six: "six",
  Seven: "seven",
  Eight: "eight",
  Nine: "nine",
  Ten: "ten",
  Page: "page",
  Knight: "knight",
  Queen: "queen",
  King: "king",
};

type ParsedCard = {
  slug: string;
  order: number;
  standardName: string;
  oracleTitle: string;
  arcana: "major" | "minor";
  suit?: "wands" | "cups" | "swords" | "pentacles";
  number?: string;
  element?: string;
  keywords: string[];
  signal: string;
  uprightMeaning: string;
  reversedMeaning: string;
  reflectionPrompt: string;
  renderNote: string;
};

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractField(block: string, field: string): string {
  const re = new RegExp(`\\*\\*${field}:\\*\\*\\s*([\\s\\S]*?)(?=\\n\\*\\*|\\n---|\\n#|$)`);
  const m = block.match(re);
  return m?.[1]?.trim() ?? "";
}

function parseCardHeader(header: string): { standardName: string; arcana: "major" | "minor"; suit?: ParsedCard["suit"]; number?: string } {
  const majorMatch = header.match(/^([0-9]+|[IVX]+)\s+—\s+(.+)$/);
  if (majorMatch) {
    return { standardName: majorMatch[2].trim(), arcana: "major" };
  }
  const minorMatch = header.match(/^(.+?)\s+—\s+(.+)$/);
  if (minorMatch) {
    const left = minorMatch[1].trim();
    const suitMatch = left.match(/^(Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Page|Knight|Queen|King)\s+of\s+(Wands|Cups|Swords|Pentacles)$/i);
    if (suitMatch) {
      return {
        standardName: minorMatch[2].trim(),
        arcana: "minor",
        suit: suitMatch[2].toLowerCase() as ParsedCard["suit"],
        number: suitMatch[1],
      };
    }
  }
  throw new Error(`Unrecognized card header: ${header}`);
}

function majorSlug(num: number, standardName: string): string {
  return `major-${String(num).padStart(2, "0")}-${slugify(standardName)}`;
}

function minorSlug(suit: string, rank: string): string {
  const rankSlug = RANK_SLUG[rank] ?? slugify(rank);
  return `${suit.toLowerCase()}-${rankSlug}`;
}

function parseCards(md: string): ParsedCard[] {
  const cards: ParsedCard[] = [];
  const cardRe = /^### (.+)$/gm;
  const matches = [...md.matchAll(cardRe)];

  for (let i = 0; i < matches.length; i++) {
    const header = matches[i][1];
    const start = matches[i].index!;
    const end = i + 1 < matches.length ? matches[i + 1].index! : md.length;
    const block = md.slice(start, end);

    if (!header.match(/^([0-9]+|[IVX]+)\s+—|^Ace of |^Two of |^Three of |^Four of |^Five of |^Six of |^Seven of |^Eight of |^Nine of |^Ten of |^Page of |^Knight of |^Queen of |^King of /)) {
      continue;
    }

    const { standardName, arcana, suit, number } = parseCardHeader(header);
    const oracleTitle = extractField(block, "0RVCL3 Title");
    const element = extractField(block, "Element");
    const keywordsRaw = extractField(block, "Core Keywords");
    const keywords = keywordsRaw.split(",").map((k) => k.trim()).filter(Boolean);
    const signal = extractField(block, "Hades Watch Signal");
    const uprightMeaning = extractField(block, "Upright Meaning");
    const reversedMeaning = extractField(block, "Reversed Meaning");
    const reflectionPrompt = extractField(block, "Reflection Prompt");
    const renderNote = extractField(block, "Arcane Tool Note");

    const missing = [
      !oracleTitle && "0RVCL3 Title",
      !keywords.length && "Core Keywords",
      !signal && "Hades Watch Signal",
      !uprightMeaning && "Upright Meaning",
      !reversedMeaning && "Reversed Meaning",
      !reflectionPrompt && "Reflection Prompt",
    ].filter(Boolean);

    if (missing.length) {
      throw new Error(`Card "${header}" missing fields: ${missing.join(", ")}`);
    }

    let slug: string;
    let order: number;

    if (arcana === "major") {
      const numPart = header.split(" — ")[0].trim();
      const num = numPart === "0" ? 0 : ROMAN_TO_NUM[numPart] ?? parseInt(numPart, 10);
      if (Number.isNaN(num)) throw new Error(`Bad major number: ${numPart}`);
      slug = majorSlug(num, standardName);
      order = num;
    } else {
      if (!suit || !number) throw new Error(`Minor card missing suit/number: ${header}`);
      slug = minorSlug(suit, number);
      const suitOrder = { wands: 0, cups: 1, swords: 2, pentacles: 3 }[suit];
      const rankOrder = Object.keys(RANK_SLUG).indexOf(number);
      order = 22 + suitOrder * 14 + rankOrder;
    }

    cards.push({
      slug,
      order,
      standardName,
      oracleTitle,
      arcana,
      suit,
      number,
      element: element || undefined,
      keywords,
      signal,
      uprightMeaning,
      reversedMeaning,
      reflectionPrompt,
      renderNote: renderNote || "",
    });
  }

  return cards.sort((a, b) => a.order - b.order);
}

function main() {
  const md = fs.readFileSync(MD_PATH, "utf8");
  const cards = parseCards(md);

  if (cards.length !== 78) {
    console.error(`Expected 78 cards, got ${cards.length}`);
    const slugs = cards.map((c) => c.slug);
    console.error("Parsed slugs:", slugs.join(", "));
    process.exit(1);
  }

  const slugs = new Set(cards.map((c) => c.slug));
  if (slugs.size !== 78) {
    console.error("Duplicate slugs detected");
    process.exit(1);
  }

  const output = `/* eslint-disable */
/** AUTO-GENERATED — do not edit. Run: npm run generate:0rvcl3-deck */
import type { OracleDeckCard } from "@/lib/arcane-tools/0rvcl3-types";

export const ORVCL3_DECK_SLUG = "0rvcl3" as const;
export const ORVCL3_DECK_NAME = "0RVCL3" as const;
export const ORVCL3_DECK_DESCRIPTION =
  "A Hades Watch-themed 78-card tarot deck for symbolic reflection, journaling, and better questions.";

export const ORVCL3_CARDS: OracleDeckCard[] = ${JSON.stringify(cards, null, 2)} as OracleDeckCard[];

export const ORVCL3_CARD_BY_SLUG: Record<string, OracleDeckCard> = Object.fromEntries(
  ORVCL3_CARDS.map((c) => [c.slug, c]),
);

export function validateOrvcl3Deck(): void {
  if (ORVCL3_CARDS.length !== 78) {
    throw new Error(\`0RVCL3 deck must have 78 cards, found \${ORVCL3_CARDS.length}\`);
  }
}
`;

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, output);
  console.log(`Generated ${cards.length} cards → ${OUT_PATH}`);
}

main();
