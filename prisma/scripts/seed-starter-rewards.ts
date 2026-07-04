import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import {
  STARTER_AVATAR_UNLOCKS,
  STARTER_BADGES,
  STARTER_RELIC_FRAGMENTS,
  STARTER_REWARD_MAPPINGS,
  STARTER_TITLES,
} from "../../src/lib/rewards/starter-rewards-seed-data";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding starter reward definitions...");

  for (const badge of STARTER_BADGES) {
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      create: {
        slug: badge.slug,
        name: badge.name,
        description: badge.description,
        profileDisplayCategory: "Missions",
        placeholderText: badge.name.slice(0, 4).toUpperCase(),
      },
      update: { name: badge.name, description: badge.description },
    });
  }
  console.log("✓ starter badges");

  for (const title of STARTER_TITLES) {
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
  console.log("✓ starter titles");

  for (const relic of STARTER_RELIC_FRAGMENTS) {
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
        unlockCondition: "Earned through missions or Dead Drops.",
        sourceLoopSlug: "starter-rewards",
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
  console.log("✓ relic fragments");

  for (const asset of STARTER_AVATAR_UNLOCKS) {
    await prisma.avatarUnlockAsset.upsert({
      where: { slug: asset.slug },
      create: {
        slug: asset.slug,
        name: asset.name,
        category: asset.category,
        rarity: "common",
        unlockSource: "starter_rewards",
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
  console.log("✓ avatar unlock hooks");

  for (const mapping of STARTER_REWARD_MAPPINGS) {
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
        reviewRequired: "reviewRequired" in mapping ? mapping.reviewRequired : false,
        repeatability: "one_time",
        updatedAt: new Date(),
      },
      update: {
        reviewRequired: "reviewRequired" in mapping ? mapping.reviewRequired : false,
        isActive: true,
        updatedAt: new Date(),
      },
    });
  }
  console.log("✓ reward mappings");

  console.log("Starter rewards seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
