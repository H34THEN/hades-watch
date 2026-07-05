import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

/** Steward/system opportunity templates — no fake user listings or conversations. */
const STARTER_OPPORTUNITIES = [
  {
    slug: "welcome-thread-helper",
    title: "Welcome Thread Helper",
    description: "Help greet new operatives in forum welcome threads with useful orientation links.",
    lane: "MODERATION" as const,
    difficulty: "Initiate",
    estimatedTime: "30–60 min/week",
    requiredSkills: "Patience, plain language, forum familiarity",
  },
  {
    slug: "accessibility-pass-volunteer",
    title: "Accessibility Pass Volunteer",
    description: "Review a route or form for keyboard navigation, contrast, and screen-reader clarity.",
    lane: "ACCESSIBILITY" as const,
    difficulty: "Field",
    estimatedTime: "1–2 hours",
    requiredSkills: "Accessibility notes, documentation",
  },
  {
    slug: "net-neighbor-button-scout",
    title: "Net Neighbor Button Scout",
    description: "Nominate safe old-web links and neighbor buttons for moderator review.",
    lane: "NET_NEIGHBOR_SCOUTING" as const,
    difficulty: "Initiate",
    estimatedTime: "30 min/week",
  },
  {
    slug: "lore-archive-summarizer",
    title: "Lore Archive Summarizer",
    description: "Summarize approved lore fragments for archive index cards — no canon overwrites.",
    lane: "LORE_WRITING" as const,
    difficulty: "Field",
    estimatedTime: "2–4 hours",
  },
  {
    slug: "mobile-qa-tester",
    title: "Mobile QA Tester",
    description: "Test key community routes on mobile for overflow, readability, and touch targets.",
    lane: "QA_TESTING" as const,
    difficulty: "Field",
    estimatedTime: "1–2 hours",
  },
  {
    slug: "badge-avatar-prompt-helper",
    title: "Badge/Avatar Asset Prompt Helper",
    description: "Draft safe Fictional Props & Tech Gear avatar prompt ideas for forge review.",
    lane: "AVATAR_ASSETS" as const,
    difficulty: "Initiate",
    estimatedTime: "1–3 hours",
  },
  {
    slug: "public-works-docs-helper",
    title: "Public Works Documentation Helper",
    description: "Improve Public Works task copy, acceptance criteria, and safety notes.",
    lane: "DOCUMENTATION" as const,
    difficulty: "Field",
    estimatedTime: "2–4 hours",
  },
  {
    slug: "guild-project-steward",
    title: "Guild Project Steward",
    description: "Help guild cells plan cooperative projects — archive shelves, salons, accessibility passes.",
    lane: "COMMUNITY_EVENTS" as const,
    difficulty: "Field",
    estimatedTime: "Flexible",
  },
  {
    slug: "forum-salon-host",
    title: "Forum Salon Host",
    description: "Propose and host a moderated weekly salon thread with a safe prompt.",
    lane: "MODERATION" as const,
    difficulty: "Field",
    estimatedTime: "1 hour/week",
  },
  {
    slug: "profile-world-theme-helper",
    title: "Profile World Theme Helper",
    description: "Help operatives build readable Profile World themes — contrast, motion-safe layouts.",
    lane: "DESIGN" as const,
    difficulty: "Initiate",
    estimatedTime: "1–2 hours",
  },
];

async function main() {
  console.log("Seeding Volunteer Board starter opportunities...");
  for (const opp of STARTER_OPPORTUNITIES) {
    await prisma.volunteerOpportunity.upsert({
      where: { slug: opp.slug },
      create: {
        ...opp,
        status: "OPEN",
        isStarterSeed: true,
        reviewRequired: false,
        accessLevel: "approved-user",
        whatNotToSubmit: "No private data, credentials, harassment, or off-platform contact pressure.",
      },
      update: {
        title: opp.title,
        description: opp.description,
        lane: opp.lane,
        difficulty: opp.difficulty,
        estimatedTime: opp.estimatedTime,
        requiredSkills: opp.requiredSkills ?? null,
        isStarterSeed: true,
        status: "OPEN",
      },
    });
    console.log(`  ✓ ${opp.slug}`);
  }
  console.log("Volunteer Board seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
