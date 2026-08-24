"use server";

import { redirect } from "next/navigation";
import { getApprovedUserForAction } from "@/lib/auth/session";
import {
  issueAuthorizationCode,
  revokeCompanionSessionForUser,
  validateAuthorizationRequest,
  type AuthorizationRequestParams,
} from "@/lib/xenobiology/companion/auth";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";

export async function approveCompanionAuthorizationAction(
  params: AuthorizationRequestParams,
): Promise<void> {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) {
    throw new Error(auth.error);
  }

  try {
    const scopes = validateAuthorizationRequest(params);
    const { redirectUrl } = await issueAuthorizationCode({
      user: auth,
      params,
      scopes,
    });
    redirect(redirectUrl);
  } catch (error) {
    if (error instanceof CompanionBridgeError) {
      throw new Error(error.message);
    }
    throw error;
  }
}

export async function denyCompanionAuthorizationAction(
  params: AuthorizationRequestParams,
): Promise<void> {
  try {
    validateAuthorizationRequest(params);
    const callbackUrl = new URL(params.redirectUri);
    callbackUrl.searchParams.set("error", "access_denied");
    callbackUrl.searchParams.set("state", params.state);
    redirect(callbackUrl.toString());
  } catch (error) {
    if (error instanceof CompanionBridgeError) {
      throw new Error(error.message);
    }
    throw error;
  }
}

export async function revokeCompanionDeviceAction(sessionId: string) {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) return { ok: false as const, error: auth.error };
  const revoked = await revokeCompanionSessionForUser(sessionId, auth.id);
  if (!revoked) return { ok: false as const, error: "Device session not found." };
  return { ok: true as const };
}
