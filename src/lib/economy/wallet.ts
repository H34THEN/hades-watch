import type { UserWallet } from "@/generated/prisma/client";
import { Prisma } from "@/generated/prisma/client";
import { DEFAULT_STARTING_SILVER } from "@/lib/economy/edicts";
import { prisma } from "@/lib/prisma";

export async function ensureUserWallet(userId: string): Promise<UserWallet> {
  const existing = await prisma.userWallet.findUnique({ where: { userId } });
  if (existing) return existing;
  try {
    return await prisma.userWallet.create({
      data: { userId, silverEdicts: DEFAULT_STARTING_SILVER },
    });
  } catch (error) {
    // Concurrent first-login / parallel RSC can race on create; treat as idempotent.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return prisma.userWallet.findUniqueOrThrow({ where: { userId } });
    }
    throw error;
  }
}

export async function getUserWallet(userId: string): Promise<UserWallet> {
  const existing = await prisma.userWallet.findUnique({ where: { userId } });
  if (existing) return existing;
  return ensureUserWallet(userId);
}

export type EdictDeltaInput = {
  userId: string;
  deltaSilver: number;
  reason: string;
  sourceType: string;
  sourceId?: string;
  metadata?: Record<string, unknown>;
};

export async function applyEdictDeltaTransactional(
  tx: Pick<typeof prisma, "userWallet">,
  input: EdictDeltaInput,
): Promise<UserWallet> {
  const wallet = await tx.userWallet.upsert({
    where: { userId: input.userId },
    create: {
      userId: input.userId,
      silverEdicts: Math.max(0, DEFAULT_STARTING_SILVER + input.deltaSilver),
    },
    update: {},
  });

  const nextBalance = Math.max(0, wallet.silverEdicts + input.deltaSilver);
  return tx.userWallet.update({
    where: { userId: input.userId },
    data: { silverEdicts: nextBalance },
  });
}

export async function adminApplyEdictDelta(input: {
  userId: string;
  deltaSilver: number;
  grantedById: string;
  reason: string;
  adminNote?: string;
}): Promise<{ ok: true; wallet: UserWallet } | { ok: false; error: string }> {
  if (input.deltaSilver === 0) return { ok: false, error: "Edict delta must be non-zero." };

  const wallet = await prisma.$transaction(async (tx) => {
    await tx.userWallet.upsert({
      where: { userId: input.userId },
      create: { userId: input.userId, silverEdicts: DEFAULT_STARTING_SILVER },
      update: {},
    });
    const current = await tx.userWallet.findUniqueOrThrow({ where: { userId: input.userId } });
    const next = Math.max(0, current.silverEdicts + input.deltaSilver);
    return tx.userWallet.update({
      where: { userId: input.userId },
      data: { silverEdicts: next },
    });
  });

  await prisma.adminRewardGrantAudit.create({
    data: {
      actorId: input.grantedById,
      recipientId: input.userId,
      grantType: "edicts",
      grantSlug: String(input.deltaSilver),
      action: input.deltaSilver > 0 ? "grant" : "revoke",
      reason: input.reason,
      adminNote: input.adminNote?.slice(0, 500) ?? null,
      sourceType: "admin_grant",
      sourceSlug: "edicts",
    },
  });

  return { ok: true, wallet };
}
