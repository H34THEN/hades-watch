"use server";

import { revalidatePath } from "next/cache";
import { getApprovedUserForAction, type ActionAuthError } from "@/lib/auth/session";
import { isAdmin } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";
import {
  getUnlockableRewards,
  getUserUnlocks,
  grantRewardToUser,
  revokeRewardFromUser,
  userHasUnlock,
} from "@/lib/rewards/unlocks";

type ActionResult<T = void> = { ok: true; data?: T } | ({ ok: false } & ActionAuthError);

async function requireAdminForUnlockAction(): Promise<
  { user: NonNullable<Awaited<ReturnType<typeof getSessionUser>>> } | { error: string }
> {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.roles)) {
    return { error: "Owner or Admin clearance required." };
  }
  return { user };
}

export async function grantUserUnlockAction(input: {
  userId: string;
  unlockType: string;
  unlockKey: string;
  sourceType?: string;
  sourceId?: string;
  reason?: string;
}): Promise<ActionResult> {
  const auth = await requireAdminForUnlockAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const result = await grantRewardToUser({
    ...input,
    grantedById: auth.user.id,
  });
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/admin/rewards");
  revalidatePath(`/admin/users/${input.userId}/rewards`);
  revalidatePath("/arcane-tools/sigilvein/settings");
  return { ok: true };
}

export async function revokeUserUnlockAction(input: {
  userId: string;
  unlockType: string;
  unlockKey: string;
}): Promise<ActionResult> {
  const auth = await requireAdminForUnlockAction();
  if ("error" in auth) return { ok: false, error: auth.error };

  const result = await revokeRewardFromUser(input.userId, input.unlockType, input.unlockKey);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/admin/rewards");
  revalidatePath(`/admin/users/${input.userId}/rewards`);
  revalidatePath("/arcane-tools/sigilvein/settings");
  return { ok: true };
}

export async function getUserUnlocksAction(userId: string) {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false as const, error: auth.error };

  const admin = isAdmin(auth.roles);
  if (auth.id !== userId && !admin) {
    return { ok: false as const, error: "Not authorized." };
  }

  const unlocks = await getUserUnlocks(userId);
  return { ok: true as const, data: unlocks };
}

export async function getUnlockableRewardsAction() {
  const auth = await requireAdminForUnlockAction();
  if ("error" in auth) return { ok: false as const, error: auth.error };
  const rewards = await getUnlockableRewards(true);
  return { ok: true as const, data: rewards };
}

export { userHasUnlock };
