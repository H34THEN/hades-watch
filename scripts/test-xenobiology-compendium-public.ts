/**
 * Privacy boundary checks for public Compendium view models.
 * Ensures public presentation helpers never surface private workshop fields.
 */
import assert from "node:assert/strict";
import {
  buildPublicProvenanceView,
  buildPublicScientificProfile,
  toPublicCompendiumCardView,
  toPublicDiscovererView,
} from "../src/lib/xenobiology/compendium/public-view";
import type { PublicCompendiumCard } from "../src/lib/xenobiology/compendium/queries";

const FORBIDDEN_SUBSTRINGS = [
  "fieldNotes",
  "field_notes",
  "email",
  "reliquary",
  "pkce",
  "accessToken",
  "refreshToken",
  "deviceInstanceId",
  "internalModeratorNote",
  "rejectionFeedback",
  "generationProvenance",
  "generationRecipe",
  "userId",
  "publisherId",
  "ownerId",
];

function assertNoForbidden(label: string, value: unknown) {
  const serialized = JSON.stringify(value);
  for (const needle of FORBIDDEN_SUBSTRINGS) {
    assert.equal(
      serialized.toLowerCase().includes(needle.toLowerCase()),
      false,
      `${label} must not contain ${needle}`,
    );
  }
}

const sampleCard: PublicCompendiumCard = {
  publicationId: "pub_1",
  registryEntryId: "reg_1",
  fullFingerprint: "a".repeat(64),
  displayFingerprint: "XW-ABCD-1234",
  entityType: "fauna",
  publicTitle: "Public observation title",
  publicSummary: "A public-safe summary.",
  publicFieldNote: "Selected public note only.",
  discoverySource: "workshop",
  publishedAt: new Date("2026-01-01T00:00:00.000Z"),
  canonical: {
    commonName: null,
    scientificName: null,
    pronunciation: null,
    publicState: "unnamed",
    updatedAt: null,
  },
  firstDiscoverer: {
    userId: "user_secret",
    displayName: "Operative Signal",
    profileHref: "/profile/signal",
  },
  isFirstDiscovererPublication: true,
};

const cardView = toPublicCompendiumCardView(sampleCard);
assert.equal(cardView.headline, "Unnamed Signal");
assert.equal(cardView.discoverer?.displayName, "Operative Signal");
assertNoForbidden("public card view", cardView);

const discovererView = toPublicDiscovererView(sampleCard.firstDiscoverer);
assert.deepEqual(discovererView, {
  displayName: "Operative Signal",
  profileHref: "/profile/signal",
});
assertNoForbidden("public discoverer view", discovererView);

const profile = buildPublicScientificProfile("fauna", {
  speciesKey: "glass_spine_runner",
  bodyPlan: "bilateral_cursorial",
  metabolism: "aerobic",
  traits: ["bioluminescent"],
  habitatMarkers: ["coastal_fog"],
});
assert.ok(profile.some((field) => field.label === "Body plan"));
assertNoForbidden("scientific profile", profile);

const provenance = buildPublicProvenanceView({
  generationRecipeHash: "recipehash",
  identitySchemaVersion: "xenobiology.identity.v1",
  fullFingerprint: "a".repeat(64),
  displayFingerprint: "XW-ABCD-1234",
  discoverySource: "workshop",
  registeredAt: new Date("2026-01-02T00:00:00.000Z"),
  publishedAt: new Date("2026-01-03T00:00:00.000Z"),
  discoverer: discovererView,
});
assert.match(provenance.assistance, /Not disclosed/i);
assert.match(provenance.synthesis, /Deterministic/i);
assertNoForbidden("provenance view", provenance);

console.log("PASS: public Compendium privacy boundary checks");
