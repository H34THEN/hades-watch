import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import {
  EXPANDED_PLAY_FUNCTIONS,
  EXPANDED_PLAY_REWARD_MAPPINGS,
  GUILD_PROJECTS,
} from "../../src/lib/mmo/expanded-play-seed-data";
import { upsertPlayFunction, upsertPlayablePrompts } from "./lib/seed-play-prompts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function seedGuildProjectRewardMappings() {
  const slugs = new Set(GUILD_PROJECTS.map((p) => p.slug));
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
  console.log(`✓ guild project reward mappings (${mappings.length})`);
}

async function main() {
  console.log("Seeding Guild Project templates...");
  const fn = EXPANDED_PLAY_FUNCTIONS.find((f) => f.slug === "guild-projects");
  if (fn) await upsertPlayFunction(prisma, fn);
  await upsertPlayablePrompts(prisma, GUILD_PROJECTS, "guild projects");
  await seedGuildProjectRewardMappings();
  console.log("Guild Projects seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
