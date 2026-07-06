import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const ACTIVE_REWARDS = [
  {
    unlockType: "rune_theme",
    unlockKey: "sigilvein.theme.k0r3-v31ns",
    displayName: "k0r3_v31ns",
    description: "Unlocks the pomegranate-red k0r3_v31ns rune image theme for SIGILVEIN.",
    category: "sigilvein",
    active: true,
    metadata: {
      themeSlug: "k0r3-v31ns",
      assetPrefix: "pomegranate",
      sourceThemeFolder: "pomegranate_theme_runes",
    },
  },
];

const PLACEHOLDER_REWARDS = [
  {
    unlockKey: "sigilvein.theme.black-clinic",
    displayName: "Black Clinic",
    themeSlug: "black-clinic",
    assetPrefix: "blackclinic",
  },
  {
    unlockKey: "sigilvein.theme.oracular-circuit",
    displayName: "Oracular Circuit",
    themeSlug: "oracular-circuit",
    assetPrefix: "oracular",
  },
  {
    unlockKey: "sigilvein.theme.daedalus-foundry",
    displayName: "Daedalus Foundry",
    themeSlug: "daedalus-foundry",
    assetPrefix: "daedalus",
  },
  {
    unlockKey: "sigilvein.theme.styx-rat",
    displayName: "Styx Rat",
    themeSlug: "styx-rat",
    assetPrefix: "styxrat",
  },
  {
    unlockKey: "sigilvein.theme.dead-index",
    displayName: "Dead Index",
    themeSlug: "dead-index",
    assetPrefix: "deadindex",
  },
  {
    unlockKey: "sigilvein.theme.underwatch",
    displayName: "Underwatch",
    themeSlug: "underwatch",
    assetPrefix: "underwatch",
  },
];

async function main() {
  console.log("Seeding unlockable rewards…");

  for (const reward of ACTIVE_REWARDS) {
    await prisma.unlockableReward.upsert({
      where: { unlockKey: reward.unlockKey },
      create: {
        unlockType: reward.unlockType,
        unlockKey: reward.unlockKey,
        displayName: reward.displayName,
        description: reward.description,
        category: reward.category,
        active: reward.active,
        metadata: reward.metadata,
        updatedAt: new Date(),
      },
      update: {
        displayName: reward.displayName,
        description: reward.description,
        category: reward.category,
        active: reward.active,
        metadata: reward.metadata,
        updatedAt: new Date(),
      },
    });
    console.log(`✓ ${reward.unlockKey}`);
  }

  for (const p of PLACEHOLDER_REWARDS) {
    await prisma.unlockableReward.upsert({
      where: { unlockKey: p.unlockKey },
      create: {
        unlockType: "rune_theme",
        unlockKey: p.unlockKey,
        displayName: p.displayName,
        description: `Future SIGILVEIN rune theme (${p.displayName}). Assets not yet available.`,
        category: "sigilvein",
        active: false,
        metadata: { themeSlug: p.themeSlug, assetPrefix: p.assetPrefix, placeholder: true },
        updatedAt: new Date(),
      },
      update: {
        displayName: p.displayName,
        active: false,
        updatedAt: new Date(),
      },
    });
    console.log(`✓ placeholder ${p.unlockKey}`);
  }

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
