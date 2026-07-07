import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for seeding");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const DICE_BADGES = [
  { slug: "dice-first-throw", name: "First Throw", description: "Cast your first bones at the Thread Table." },
  { slug: "dice-learned-the-bones", name: "Learned the Bones", description: "Completed the Practice Table tutorial." },
  { slug: "dice-first-gold", name: "First Gold", description: "Won at least 100 Silver Edicts in a single cast." },
  { slug: "dice-first-thread-cast", name: "First Thread Cast", description: "Played The Threefold Throw against the Fates." },
  { slug: "dice-fate-touched", name: "Fate Touched", description: "Won a cast against the Fates." },
  { slug: "dice-knotbreaker", name: "Knotbreaker", description: "Survived a Thread Knot without shame." },
  { slug: "dice-triple-fate", name: "Triple Fate", description: "Threw triples against the Fates." },
  { slug: "dice-thread-cutter", name: "Thread Cutter", description: "Cut a clean winning thread." },
  { slug: "dice-gate-toucher", name: "Gate Toucher", description: "Approached Cerberus at the Gate." },
  { slug: "dice-three-heads-bow", name: "Three Heads Bow", description: "Passed all three of Cerberus's heads." },
  { slug: "dice-barkproof", name: "Barkproof", description: "Left the gate without a full denial." },
  { slug: "dice-good-dog-bad-odds", name: "Good Dog, Bad Odds", description: "Won a Cerberus gate with two passes." },
  { slug: "dice-third-head-blinked", name: "The Third Head Blinked", description: "Passed the Starved Head." },
  { slug: "dice-first-daily-thread", name: "First Daily Thread", description: "Marked the Daily Thread once." },
  { slug: "dice-seven-threads-returned", name: "Seven Threads Returned", description: "Returned to the Daily Thread across seven days." },
  { slug: "dice-measured-hand", name: "Measured Hand", description: "Received Measured Mercy at the Fates table." },
  { slug: "dice-gentle-return", name: "Gentle Return", description: "Returned to the Daily Thread without streak shame." },
  { slug: "dice-no-streak-shame", name: "No Streak Shame", description: "The table remains when you rest." },
] as const;

const DICE_LOOT = [
  { slug: "threadbare-coin", name: "Threadbare Coin", rarity: "common" as const, description: "A silver-edged coin worn smooth by nervous thumbs.", flavorText: "Not currency — a souvenir of a night at the Thread Table." },
  { slug: "gate-scratched-dice", name: "Gate-Scratched Dice", rarity: "uncommon" as const, description: "Bone dice marked by Cerberus's collar sparks.", flavorText: "Good dog. Bad odds." },
  { slug: "red-thread-knot", name: "Red Thread Knot", rarity: "uncommon" as const, description: "A lacquered knot from a Thread Knot push.", flavorText: "Neither side claimed the line." },
  { slug: "wet-obol", name: "Wet Obol", rarity: "common" as const, description: "A river-cold token for future Charon's Crossing.", flavorText: "Charon's Crossing wakes soon." },
  { slug: "bowl-of-underworld-kibble", name: "Bowl of Underworld Kibble", rarity: "common" as const, description: "Cerberus-approved morale snack. Symbolic only.", flavorText: "Three heads, one bowl, zero real calories." },
  { slug: "atropos-unused-shear", name: "Atropos's Unused Shear", rarity: "uncommon" as const, description: "A decorative shear that never cut your thread.", flavorText: "Measured mercy, measured myth." },
  { slug: "lantern-on-the-water", name: "Lantern on the Water", rarity: "common" as const, description: "A tiny lantern trinket for profile display.", flavorText: "Light for the ledger, not the river toll." },
  { slug: "three-headed-coin", name: "Three-Headed Coin", rarity: "rare" as const, description: "Rare coin stamped with three gate profiles.", flavorText: "Three heads bow — or pretend to." },
  { slug: "omen-glass-shard", name: "Omen Glass Shard", rarity: "uncommon" as const, description: "Fragment from a cracked probability pane.", flavorText: "Not prophecy. Just pretty math." },
  { slug: "bone-dice-no-prediction", name: "Bone Dice (No Prediction)", rarity: "common" as const, description: "Practice dice that refuse to tell futures.", flavorText: "Learn the bones. Leave the oracle out of it." },
] as const;

async function main() {
  console.log("Seeding Dice Against the Fates...");

  for (const badge of DICE_BADGES) {
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      create: {
        slug: badge.slug,
        name: badge.name,
        description: badge.description,
        profileDisplayCategory: "dice",
        tier: "dice",
      },
      update: {
        name: badge.name,
        description: badge.description,
        profileDisplayCategory: "dice",
      },
    });
  }
  console.log(`✓ ${DICE_BADGES.length} dice badges`);

  for (const loot of DICE_LOOT) {
    await prisma.mmoLoot.upsert({
      where: { slug: loot.slug },
      create: {
        slug: loot.slug,
        name: loot.name,
        type: "relic",
        rarity: loot.rarity,
        description: loot.description,
        flavorText: loot.flavorText,
        displayLocation: "dice_table",
        sourceLoopSlug: "dice-against-the-fates",
        isActive: true,
      },
      update: {
        name: loot.name,
        type: "relic",
        rarity: loot.rarity,
        description: loot.description,
        flavorText: loot.flavorText,
        displayLocation: "dice_table",
        isActive: true,
      },
    });
  }
  console.log(`✓ ${DICE_LOOT.length} dice loot items`);

  console.log("Dice Against the Fates seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
