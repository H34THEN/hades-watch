import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import {
  ONBOARDING_AVATAR_UNLOCKS,
  ONBOARDING_BADGES,
  ONBOARDING_RELIC_FRAGMENTS,
  ONBOARDING_REWARD_MAPPINGS,
  ONBOARDING_TITLES,
} from "../../src/lib/rewards/onboarding-rewards-seed-data";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding onboarding rewards...");

  for (const badge of ONBOARDING_BADGES) {
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      create: {
        slug: badge.slug,
        name: badge.name,
        description: badge.description,
        profileDisplayCategory: "Onboarding",
        placeholderText: badge.name.slice(0, 4).toUpperCase(),
      },
      update: { name: badge.name, description: badge.description },
    });
  }

  for (const title of ONBOARDING_TITLES) {
    await prisma.playerTitle.upsert({
      where: { slug: title.slug },
      create: {
        slug: title.slug,
        title: title.title,
        category: "field",
        unlockCondition: title.unlockCondition,
        updatedAt: new Date(),
      },
      update: { title: title.title, unlockCondition: title.unlockCondition, isActive: true, updatedAt: new Date() },
    });
  }

  for (const relic of ONBOARDING_RELIC_FRAGMENTS) {
    await prisma.mmoLoot.upsert({
      where: { slug: relic.slug },
      create: {
        name: relic.name,
        slug: relic.slug,
        type: "relic",
        rarity: "common",
        description: relic.flavorText,
        flavorText: relic.flavorText,
        displayLocation: "relic",
        unlockCondition: "Complete the New Operative path.",
        sourceLoopSlug: "onboarding",
        isActive: true,
        updatedAt: new Date(),
      },
      update: {
        name: relic.name,
        description: relic.flavorText,
        flavorText: relic.flavorText,
        isActive: true,
        updatedAt: new Date(),
      },
    });
  }

  for (const asset of ONBOARDING_AVATAR_UNLOCKS) {
    await prisma.avatarUnlockAsset.upsert({
      where: { slug: asset.slug },
      create: {
        slug: asset.slug,
        name: asset.name,
        category: asset.category,
        rarity: "common",
        unlockSource: "onboarding",
        assetPath: `/avatar-unlocks/placeholder/${asset.slug}.png`,
        visualDescription: asset.visualDescription,
        updatedAt: new Date(),
      },
      update: {
        name: asset.name,
        category: asset.category,
        visualDescription: asset.visualDescription,
        isActive: true,
        updatedAt: new Date(),
      },
    });
  }

  for (const mapping of ONBOARDING_REWARD_MAPPINGS) {
    await prisma.rewardMapping.upsert({
      where: {
        sourceType_sourceSlug_rewardType_rewardSlug: {
          sourceType: mapping.sourceType,
          sourceSlug: mapping.sourceSlug,
          rewardType: mapping.rewardType,
          rewardSlug: mapping.rewardSlug,
        },
      },
      create: {
        sourceType: mapping.sourceType,
        sourceSlug: mapping.sourceSlug,
        rewardType: mapping.rewardType,
        rewardSlug: mapping.rewardSlug,
        repeatability: "one_time",
        reviewRequired: false,
        isActive: true,
        updatedAt: new Date(),
      },
      update: { isActive: true, reviewRequired: false, updatedAt: new Date() },
    });
  }

  console.log("Onboarding rewards seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
