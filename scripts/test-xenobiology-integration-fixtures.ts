import "dotenv/config";
import { hashPassword } from "../src/lib/auth/password";

const TEST_PREFIX = "xeno-integration-";

export type DisposableTestUser = {
  id: string;
  email: string;
};

export async function createDisposableTestUsers(count: number): Promise<DisposableTestUser[]> {
  const { prisma } = await import("../src/lib/prisma");
  const passwordHash = await hashPassword("xeno-test-local-only");
  const stamp = Date.now();
  const users: DisposableTestUser[] = [];

  for (let i = 0; i < count; i += 1) {
    const email = `${TEST_PREFIX}${stamp}-${i}@operative.hadeswatch.local`;
    const user = await prisma.user.create({
      data: {
        email,
        name: `Xeno Test User ${i}`,
        passwordHash,
        isTestAccount: true,
        accountStatus: "Approved",
        approvedAt: new Date(),
        approvalSource: "XENO_INTEGRATION_TEST",
      },
    });
    users.push({ id: user.id, email });
  }

  return users;
}

export async function grantModeratorRole(userId: string): Promise<boolean> {
  const { prisma } = await import("../src/lib/prisma");
  const modRole = await prisma.role.findUnique({ where: { name: "Moderator" } });
  if (!modRole) return false;
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId, roleId: modRole.id } },
    update: {},
    create: { userId, roleId: modRole.id },
  });
  return true;
}

export async function cleanupDisposableTestUsers(userIds: string[]) {
  const { prisma } = await import("../src/lib/prisma");
  if (!userIds.length) return;

  const recordIds = (
    await prisma.xenobiologyRecord.findMany({
      where: { ownerId: { in: userIds } },
      select: { id: true, registryEntryId: true },
    })
  ).map((r) => r.id);

  const registryIds = (
    await prisma.xenobiologyDiscoveryClaim.findMany({
      where: { discovererId: { in: userIds } },
      select: { registryEntryId: true },
    })
  ).map((c) => c.registryEntryId);

  await prisma.xenobiologyPublication.deleteMany({
    where: {
      OR: [{ publisherId: { in: userIds } }, { recordId: { in: recordIds } }],
    },
  });
  await prisma.xenobiologyNamingProposal.deleteMany({ where: { proposerId: { in: userIds } } });
  await prisma.moderationReport.deleteMany({
    where: { reporterId: { in: userIds } },
  });
  await prisma.xenobiologyIdempotencyKey.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.xenobiologyRecord.deleteMany({ where: { ownerId: { in: userIds } } });
  await prisma.xenobiologyDiscoveryClaim.deleteMany({ where: { discovererId: { in: userIds } } });
  if (registryIds.length) {
    await prisma.xenobiologyNameHistory.deleteMany({ where: { registryEntryId: { in: registryIds } } });
    await prisma.xenobiologyNamingProposal.deleteMany({ where: { registryEntryId: { in: registryIds } } });
    await prisma.xenobiologyRegistryEntry.deleteMany({ where: { id: { in: registryIds } } });
  }

  await prisma.user.deleteMany({ where: { id: { in: userIds }, isTestAccount: true } });
}

export async function cleanupTestPrefixArtifacts() {
  const { prisma } = await import("../src/lib/prisma");
  const users = await prisma.user.findMany({
    where: { email: { startsWith: TEST_PREFIX }, isTestAccount: true },
    select: { id: true },
  });
  await cleanupDisposableTestUsers(users.map((u) => u.id));
}
