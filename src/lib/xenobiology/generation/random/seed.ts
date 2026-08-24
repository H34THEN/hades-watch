import { createHash, randomBytes } from "crypto";
import type { XoshiroState } from "@/lib/xenobiology/generation/random/xoshiro128ss";
import { GENERATOR_VERSION } from "@/lib/xenobiology/generation/constants";

export function sha256Bytes(input: string): Buffer {
  return createHash("sha256").update(input, "utf8").digest();
}

/** Derive four UInt32 words from SHA-256(seed UTF-8), little-endian. */
export function seedStringToState(seed: string): XoshiroState {
  const hash = sha256Bytes(seed);
  return [
    hash.readUInt32LE(0),
    hash.readUInt32LE(4),
    hash.readUInt32LE(8),
    hash.readUInt32LE(12),
  ];
}

/** Domain-separated substream path for hierarchical rerolls. */
export function deriveSubstreamSeed(rootSeed: string, path: string): string {
  return createHash("sha256")
    .update(`${rootSeed}\0${GENERATOR_VERSION}\0${path}`, "utf8")
    .digest("hex");
}

export function normalizeTextSeed(seed: string): string {
  return seed.normalize("NFC").trim();
}

export function randomRootSeed(): string {
  return createHash("sha256").update(randomBytes(32)).digest("hex").slice(0, 16);
}
