import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import {
  DAILY_SIGNALS,
  EXPANDED_PLAY_FUNCTIONS,
  EXPANDED_PLAY_REWARD_MAPPINGS,
} from "../../src/lib/mmo/expanded-play-seed-data";
import { upsertPlayFunction, upsertPlayablePrompts } from "./lib/seed-play-prompts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function seedDailyRewardMappings() {
  const slugs = new Set(DAILY_SIGNALS.map((p) => p.slug));
  const mappings = EXPANDED_PLAY_REWARD_MAPPINGS.filter((m) => slugs.has(m.sourceSlug));
  for (const m of mappings) {
    await prisma.rewardMapping.upsert({
      where: {
        sourceType_sourceSlug_rewardType_rewardSlug: {
          sourceType: "play_prompt",
          sourceSlug: m.sourceSlug,
          rewardType: m.rewardType,
          rewardSlug: m.rewardSlug,
        },
      },
      create: {
        sourceType: "play_prompt",
        sourceSlug: m.sourceSlug,
        rewardType: m.rewardType,
        rewardSlug: m.rewardSlug,
        repeatability: m.repeatability ?? "one_time",
        reviewRequired: m.reviewRequired ?? false,
        adminNotes: m.notes ?? null,
        isActive: true,
        updatedAt: new Date(),
      },
      update: {
        repeatability: m.repeatability ?? "one_time",
        reviewRequired: m.reviewRequired ?? false,
        adminNotes: m.notes ?? null,
        isActive: true,
        updatedAt: new Date(),
      },
    });
  }
  console.log(`✓ daily signal reward mappings (${mappings.length})`);
}

async function main() {
  console.log("Seeding Daily Signals...");
  const fn = EXPANDED_PLAY_FUNCTIONS.find((f) => f.slug === "daily-signals");
  if (fn) await upsertPlayFunction(prisma, fn);
  await upsertPlayablePrompts(prisma, DAILY_SIGNALS, "daily signals");
  await seedDailyRewardMappings();
  console.log("Daily Signals seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
