import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import {
  buildEmotionTaxonomySeed,
  CIRCE_COLOR_PRESET_SEED,
  CIRCE_REGULATION_TOOL_SEED,
} from "../seed/circe/emotionTaxonomy";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function seedColorPresets() {
  for (const preset of CIRCE_COLOR_PRESET_SEED) {
    const existing = await prisma.circeColorPreset.findFirst({
      where: { label: preset.label },
    });
    if (existing) {
      await prisma.circeColorPreset.update({
        where: { id: existing.id },
        data: { hex: preset.hex, sortOrder: preset.sortOrder, active: true },
      });
    } else {
      await prisma.circeColorPreset.create({ data: preset });
    }
  }
  console.log(`Seeded ${CIRCE_COLOR_PRESET_SEED.length} color presets`);
}

async function seedRegulationTools() {
  for (const tool of CIRCE_REGULATION_TOOL_SEED) {
    await prisma.circeRegulationTool.upsert({
      where: { slug: tool.slug },
      create: {
        slug: tool.slug,
        title: tool.title,
        description: tool.description,
        steps: tool.steps,
        sortOrder: tool.sortOrder,
        active: true,
      },
      update: {
        title: tool.title,
        description: tool.description,
        steps: tool.steps,
        sortOrder: tool.sortOrder,
        active: true,
      },
    });
  }
  console.log(`Seeded ${CIRCE_REGULATION_TOOL_SEED.length} regulation tools`);
}

async function seedEmotionTaxonomy() {
  const rows = buildEmotionTaxonomySeed();
  const existingCount = await prisma.circeEmotionTaxonomy.count();
  if (existingCount >= rows.length) {
    console.log(`Emotion taxonomy already seeded (${existingCount} rows)`);
    return;
  }
  await prisma.circeEmotionTaxonomy.deleteMany({});
  await prisma.circeEmotionTaxonomy.createMany({ data: rows });
  console.log(`Seeded ${rows.length} emotion taxonomy rows`);
}

async function main() {
  await seedColorPresets();
  await seedRegulationTools();
  await seedEmotionTaxonomy();
  console.log("CIRCE seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
