import { createHash } from "crypto";

export function hashIdempotencyRequest(payload: unknown): string {
  return createHash("sha256").update(JSON.stringify(payload), "utf8").digest("hex");
}
