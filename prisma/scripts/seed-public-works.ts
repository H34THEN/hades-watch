import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import {
  EXPANDED_PLAY_FUNCTIONS,
  EXPANDED_PLAY_REWARD_MAPPINGS,
  PUBLIC_WORKS_PROMPT,
  PUBLIC_WORKS_TASKS,
} from "../../src/lib/mmo/expanded-play-seed-data";
import {
  upsertPlayFunction,
  upsertPlayablePrompts,
  upsertPublicWorksTasks,
} from "./lib/seed-play-prompts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function seedPublicWorksRewardMappings() {
  const mappings = EXPANDED_PLAY_REWARD_MAPPINGS.filter((m) => m.sourceSlug.startsWith("pw-"));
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
  console.log(`✓ public works reward mappings (${mappings.length})`);
}

async function main() {
  console.log("Seeding Public Works Board...");
  const fn = EXPANDED_PLAY_FUNCTIONS.find((f) => f.slug === "public-works-board");
  if (fn) await upsertPlayFunction(prisma, fn);
  await upsertPlayablePrompts(prisma, [PUBLIC_WORKS_PROMPT], "public works submission prompt");
  await upsertPublicWorksTasks(prisma, PUBLIC_WORKS_TASKS);
  await seedPublicWorksRewardMappings();
  console.log("Public Works seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
