import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import {
  EXPANDED_PLAY_FUNCTIONS,
  EXPANDED_PLAY_REWARD_MAPPINGS,
  WEEKLY_FACTION_CALLS,
} from "../../src/lib/mmo/expanded-play-seed-data";
import { upsertPlayFunction, upsertPlayablePrompts } from "./lib/seed-play-prompts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function seedFactionRewardMappings() {
  const slugs = new Set(WEEKLY_FACTION_CALLS.map((p) => p.slug));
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
        reviewRequired: m.reviewRequired ?? true,
        adminNotes: m.notes ?? null,
        isActive: true,
        updatedAt: new Date(),
      },
      update: {
        repeatability: m.repeatability ?? "one_time",
        reviewRequired: m.reviewRequired ?? true,
        adminNotes: m.notes ?? null,
        isActive: true,
        updatedAt: new Date(),
      },
    });
  }
  console.log(`✓ faction call reward mappings (${mappings.length})`);
}

async function main() {
  console.log("Seeding Weekly Faction Calls...");
  const fn = EXPANDED_PLAY_FUNCTIONS.find((f) => f.slug === "weekly-faction-calls");
  if (fn) await upsertPlayFunction(prisma, fn);
  await upsertPlayablePrompts(prisma, WEEKLY_FACTION_CALLS, "weekly faction calls");
  await seedFactionRewardMappings();
  console.log("Weekly Faction Calls seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
