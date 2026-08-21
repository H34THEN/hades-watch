import { prisma } from "@/lib/prisma";
import { XenobiologyServiceError } from "@/lib/xenobiology/errors";

export const DISCOVERY_REGISTER_OPERATION = "xenobiology.discovery.register";

const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;

export async function resolveIdempotency<T>(input: {
  userId: string;
  operation: string;
  key: string;
  requestHash: string;
}): Promise<{ kind: "replay"; result: T } | { kind: "conflict" } | { kind: "fresh" }> {
  const existing = await prisma.xenobiologyIdempotencyKey.findUnique({
    where: {
      userId_operation_key: {
        userId: input.userId,
        operation: input.operation,
        key: input.key,
      },
    },
  });

  if (!existing) return { kind: "fresh" };
  if (existing.expiresAt.getTime() < Date.now()) {
    await prisma.xenobiologyIdempotencyKey.delete({ where: { id: existing.id } });
    return { kind: "fresh" };
  }
  if (existing.requestHash !== input.requestHash) {
    return { kind: "conflict" };
  }
  return { kind: "replay", result: existing.resultJson as T };
}

export async function storeIdempotencyResult(input: {
  userId: string;
  operation: string;
  key: string;
  requestHash: string;
  result: unknown;
}): Promise<void> {
  const expiresAt = new Date(Date.now() + IDEMPOTENCY_TTL_MS);
  await prisma.xenobiologyIdempotencyKey.upsert({
    where: {
      userId_operation_key: {
        userId: input.userId,
        operation: input.operation,
        key: input.key,
      },
    },
    create: {
      userId: input.userId,
      operation: input.operation,
      key: input.key,
      requestHash: input.requestHash,
      resultJson: input.result as object,
      expiresAt,
    },
    update: {
      requestHash: input.requestHash,
      resultJson: input.result as object,
      expiresAt,
    },
  });
}

export function requireIdempotencyKey(key: string | undefined | null): string {
  const trimmed = key?.trim();
  if (!trimmed || trimmed.length < 8 || trimmed.length > 128) {
    throw new XenobiologyServiceError(
      "IDEMPOTENCY_KEY_REQUIRED",
      "A valid idempotency key is required.",
    );
  }
  return trimmed;
}
