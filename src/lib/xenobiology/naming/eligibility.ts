import { prisma } from "@/lib/prisma";
import { XenobiologyServiceError } from "@/lib/xenobiology/errors";

export async function assertNamingEligible(userId: string, registryEntryId: string): Promise<void> {
  const claim = await prisma.xenobiologyDiscoveryClaim.findUnique({
    where: { registryEntryId },
    select: { discovererId: true },
  });

  if (!claim) {
    throw new XenobiologyServiceError("NAMING_NOT_ELIGIBLE", "Registry identity has no discovery claim.");
  }

  if (claim.discovererId !== userId) {
    throw new XenobiologyServiceError(
      "NAMING_NOT_ELIGIBLE",
      "Only the first discoverer may propose canonical names for this identity.",
    );
  }
}

export async function isNamingEligible(userId: string, registryEntryId: string): Promise<boolean> {
  const claim = await prisma.xenobiologyDiscoveryClaim.findUnique({
    where: { registryEntryId },
    select: { discovererId: true },
  });
  return claim?.discovererId === userId;
}
