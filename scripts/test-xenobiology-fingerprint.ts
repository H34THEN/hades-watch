import { readFileSync } from "fs";
import { join } from "path";
import {
  canonicalizeEnvelope,
  computeIdentityFingerprint,
  serializeCanonicalJson,
  type IdentityEnvelopeV1,
} from "../src/lib/xenobiology/fingerprint/index";
import { assertNoSecretStructuredKeys } from "../src/lib/xenobiology/secret-guard";

type FixtureFile = {
  vectors: Array<{
    id: string;
    input: IdentityEnvelopeV1;
    alternateInput?: IdentityEnvelopeV1;
    canonicalSerialized: string;
    expectedSha256: string;
    expectedDisplayCode: string;
    sameFingerprintAs?: string;
    differentFingerprintFrom?: string;
  }>;
};

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

function loadFixtures(): FixtureFile {
  const path = join(process.cwd(), "integration/xenobiology/test-vectors/fingerprint-v1.json");
  return JSON.parse(readFileSync(path, "utf8")) as FixtureFile;
}

function runFingerprintFixtures(fixtures: FixtureFile) {
  const byId = new Map<string, string>();

  for (const vector of fixtures.vectors) {
    const canonical = serializeCanonicalJson(canonicalizeEnvelope(vector.input));
    assert(
      canonical === vector.canonicalSerialized,
      `${vector.id}: canonical serialized mismatch\n expected: ${vector.canonicalSerialized}\n actual:   ${canonical}`,
    );

    const result = computeIdentityFingerprint(vector.input);
    assert(
      result.fullFingerprint === vector.expectedSha256,
      `${vector.id}: SHA-256 mismatch expected ${vector.expectedSha256} got ${result.fullFingerprint}`,
    );
    assert(
      result.displayFingerprint === vector.expectedDisplayCode,
      `${vector.id}: display code mismatch expected ${vector.expectedDisplayCode} got ${result.displayFingerprint}`,
    );

    if (vector.alternateInput) {
      const alt = computeIdentityFingerprint(vector.alternateInput);
      assert(
        alt.fullFingerprint === result.fullFingerprint,
        `${vector.id}: alternate input should match fingerprint`,
      );
    } else if (vector.id === "unicode-nfc-equivalence") {
      const nfdEnvelope: IdentityEnvelopeV1 = {
        ...vector.input,
        identity: {
          ...vector.input.identity,
          labelKey: "cafe\u0301",
        },
      };
      const nfd = computeIdentityFingerprint(nfdEnvelope);
      assert(
        nfd.fullFingerprint === result.fullFingerprint,
        `${vector.id}: NFD decomposed input should match NFC fingerprint`,
      );
    }

    byId.set(vector.id, result.fullFingerprint);
  }

  for (const vector of fixtures.vectors) {
    if (vector.sameFingerprintAs) {
      assert(
        byId.get(vector.id) === byId.get(vector.sameFingerprintAs),
        `${vector.id} should match ${vector.sameFingerprintAs}`,
      );
    }
    if (vector.differentFingerprintFrom) {
      assert(
        byId.get(vector.id) !== byId.get(vector.differentFingerprintFrom),
        `${vector.id} should differ from ${vector.differentFingerprintFrom}`,
      );
    }
  }
}

function runSecretGuardTests() {
  assertNoSecretStructuredKeys({ speciesKey: "ok", notes: "mention password in prose" });

  let threw = false;
  try {
    assertNoSecretStructuredKeys({ reliquary: { token: "x" } });
  } catch {
    threw = true;
  }
  assert(threw, "secret guard should reject structured reliquary key");

  threw = false;
  try {
    assertNoSecretStructuredKeys({ nested: { privateKey: "abc" } });
  } catch {
    threw = true;
  }
  assert(threw, "secret guard should reject nested privateKey");
}

function main() {
  const fixtures = loadFixtures();
  runFingerprintFixtures(fixtures);
  runSecretGuardTests();
  console.log(`PASS: ${fixtures.vectors.length} fingerprint vectors + secret guard checks`);
}

main();
