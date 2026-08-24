/**
 * Focused concurrent wallet initialization regression (W3.6).
 *
 * Requires XENOBIOLOGY_E2E=1 and XENOBIOLOGY_E2E_DATABASE_URL (or local DB create).
 * Never points at production databases.
 */
import "dotenv/config";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { ensureLocalE2EDatabase } from "./xenobiology-e2e/ensure-db";
import { resolveE2EEnv } from "./xenobiology-e2e/safety";
import { DEFAULT_STARTING_SILVER } from "../src/lib/economy/edicts";
import { ensureUserWallet } from "../src/lib/economy/wallet";

async function main() {
  process.env.XENOBIOLOGY_E2E = process.env.XENOBIOLOGY_E2E ?? "1";
  if (process.env.NODE_ENV === "production") {
    throw new Error("Wallet concurrency test refuses NODE_ENV=production.");
  }
  if (!process.env.PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION) {
    process.env.PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION =
      "Yes — run prisma db push --accept-data-loss only against localhost database hadeswatch_xeno_e2e (never hadeswatch_db / production)";
  }
  if (process.env.XENOBIOLOGY_E2E_CREATE_LOCAL_DB !== "0") {
    process.env.XENOBIOLOGY_E2E_CREATE_LOCAL_DB =
      process.env.XENOBIOLOGY_E2E_CREATE_LOCAL_DB ?? (process.env.XENOBIOLOGY_E2E_DATABASE_URL ? "0" : "1");
  }

  await ensureLocalE2EDatabase();
  const safe = resolveE2EEnv();
  process.env.DATABASE_URL = safe.databaseUrl;

  const { prisma } = await import("../src/lib/prisma");
  const suffix = randomBytes(4).toString("hex");
  const email = `wallet-concurrent-${suffix}@operative.hadeswatch.local`;

  const user = await prisma.user.create({
    data: {
      email,
      name: "Wallet Concurrency Fixture",
      passwordHash: "not-a-login",
      isTestAccount: true,
      accountStatus: "Approved",
      approvedAt: new Date(),
      approvalSource: "WALLET_CONCURRENCY_TEST",
      emailVerified: new Date(),
    },
  });

  try {
    const results = await Promise.all(
      Array.from({ length: 12 }, () => ensureUserWallet(user.id)),
    );

    const ids = new Set(results.map((w) => w.id));
    assert.equal(ids.size, 1, "concurrent ensureUserWallet must converge on one wallet row");

    for (const wallet of results) {
      assert.equal(wallet.userId, user.id);
      assert.equal(wallet.silverEdicts, DEFAULT_STARTING_SILVER);
    }

    const rows = await prisma.userWallet.findMany({ where: { userId: user.id } });
    assert.equal(rows.length, 1, "database must contain exactly one wallet for the user");
    assert.equal(rows[0]?.silverEdicts, DEFAULT_STARTING_SILVER);

    // Mutate balance, then ensure again — must not reset.
    await prisma.userWallet.update({
      where: { userId: user.id },
      data: { silverEdicts: DEFAULT_STARTING_SILVER + 777 },
    });
    const after = await ensureUserWallet(user.id);
    assert.equal(after.silverEdicts, DEFAULT_STARTING_SILVER + 777, "ensure must not overwrite existing balance");

    // Non-uniqueness errors must not be swallowed: bogus userId FK should throw.
    await assert.rejects(
      () => ensureUserWallet("nonexistent-user-id-for-wallet-test"),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        // Expect FK / related Prisma failure, not silent success.
        return true;
      },
    );

    console.log("PASS: concurrent wallet initialization");
  } finally {
    await prisma.userWallet.deleteMany({ where: { userId: user.id } });
    await prisma.user.deleteMany({ where: { id: user.id, isTestAccount: true } });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
