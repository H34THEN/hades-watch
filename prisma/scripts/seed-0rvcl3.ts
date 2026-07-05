import "dotenv/config";
import { validateOrvcl3Deck, ORVCL3_CARDS, ORVCL3_DECK_NAME } from "../../src/lib/arcane-tools/0rvcl3-deck.generated";

async function main() {
  validateOrvcl3Deck();
  console.log(`✓ ${ORVCL3_DECK_NAME} deck validated: ${ORVCL3_CARDS.length} cards`);
  console.log("  Static deck — no database seed required.");
  console.log("  Source: docs/arcane-tools/0RVCL3_TAROT_DECK.md");
  console.log("  Regenerate: npm run generate:0rvcl3-deck");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
