import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { GLITCH_LEXICON_SEED_TERMS } from "../seed/gl1tch-lexicon/seed-data";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  let upserted = 0;
  for (const row of GLITCH_LEXICON_SEED_TERMS) {
    const term = await prisma.glitchLexiconTerm.upsert({
      where: { slug: row.slug },
      create: {
        slug: row.slug,
        term: row.term,
        normalizedTerm: row.normalizedTerm ?? row.term.toLowerCase(),
        displayTerm: row.displayTerm ?? row.term,
        shortDefinition: row.shortDefinition,
        longDefinition: row.longDefinition ?? null,
        category: row.category,
        tags: row.tags ?? [],
        variants: row.variants ?? [],
        examples: row.examples ?? [],
        firstSeenApprox: row.firstSeenApprox ?? null,
        platformContext: row.platformContext ?? [],
        riskLevel: row.riskLevel,
        safetyNote: row.safetyNote ?? null,
        usageNote: row.usageNote ?? null,
        originNote: row.originNote ?? null,
        status: "active",
        sourceType: "seed",
      },
      update: {
        term: row.term,
        normalizedTerm: row.normalizedTerm ?? row.term.toLowerCase(),
        displayTerm: row.displayTerm ?? row.term,
        shortDefinition: row.shortDefinition,
        longDefinition: row.longDefinition ?? null,
        category: row.category,
        tags: row.tags ?? [],
        variants: row.variants ?? [],
        examples: row.examples ?? [],
        firstSeenApprox: row.firstSeenApprox ?? null,
        platformContext: row.platformContext ?? [],
        riskLevel: row.riskLevel,
        safetyNote: row.safetyNote ?? null,
        usageNote: row.usageNote ?? null,
        originNote: row.originNote ?? null,
        status: "active",
        sourceType: "seed",
      },
    });

    const existingChange = await prisma.glitchLexiconChange.findFirst({
      where: { termId: term.id, changeType: "new_term" },
    });
    if (!existingChange) {
      await prisma.glitchLexiconChange.create({
        data: {
          termId: term.id,
          changeType: "new_term",
          summary: `Initial archive entry for "${row.term}".`,
          context: "Seeded from GL1TCH LEXICON starter glossary.",
          sourceNote: "seed-gl1tch-lexicon",
        },
      });
    }
    upserted++;
  }
  console.log(`Seeded ${upserted} GL1TCH LEXICON terms`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
