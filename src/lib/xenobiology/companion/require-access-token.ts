import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashOpaqueToken } from "@/lib/xenobiology/companion/crypto";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";
import type { CompanionScope } from "@/lib/xenobiology/companion/scopes";
import { scopesInclude } from "@/lib/xenobiology/companion/scopes";

export type CompanionAuthContext = {
  userId: string;
  sessionId: string;
  clientId: string;
  scopes: string[];
  accessTokenId: string;
};

const LAST_USED_THROTTLE_MS = 60_000;

function parseBearerToken(request: NextRequest): string | null {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token || null;
}

export async function requireCompanionAccessToken(
  request: NextRequest,
  requiredScope?: CompanionScope,
): Promise<CompanionAuthContext> {
  const raw = parseBearerToken(request);
  if (!raw) {
    throw new CompanionBridgeError("COMPANION_ACCESS_TOKEN_INVALID", "Bearer access token required.", 401);
  }

  const tokenHash = hashOpaqueToken(raw);
  const token = await prisma.xenobiologyCompanionAccessToken.findUnique({
    where: { tokenHash },
    include: {
      session: { include: { user: true } },
    },
  });

  if (!token || token.revokedAt) {
    throw new CompanionBridgeError("COMPANION_ACCESS_TOKEN_INVALID", "Invalid access token.", 401);
  }
  if (token.expiresAt.getTime() <= Date.now()) {
    throw new CompanionBridgeError("COMPANION_ACCESS_TOKEN_EXPIRED", "Access token expired.", 401);
  }
  if (token.session.revokedAt) {
    throw new CompanionBridgeError("COMPANION_SESSION_REVOKED", "Companion session revoked.", 401);
  }

  const user = token.session.user;
  if (user.disabled || user.banned || user.accountStatus !== "Approved") {
    throw new CompanionBridgeError("COMPANION_SESSION_REVOKED", "Account is not approved.", 403);
  }

  if (requiredScope && !scopesInclude(token.scopes, requiredScope)) {
    throw new CompanionBridgeError("COMPANION_SCOPE_REQUIRED", `Scope ${requiredScope} is required.`, 403);
  }

  const shouldTouch =
    Date.now() - token.session.lastUsedAt.getTime() >= LAST_USED_THROTTLE_MS;
  if (shouldTouch) {
    await prisma.xenobiologyCompanionSession.update({
      where: { id: token.sessionId },
      data: { lastUsedAt: new Date() },
    });
  }

  return {
    userId: user.id,
    sessionId: token.sessionId,
    clientId: token.session.clientId,
    scopes: token.scopes,
    accessTokenId: token.id,
  };
}

export async function requireCompanionAccessTokenFromValue(
  rawToken: string,
  requiredScope?: CompanionScope,
): Promise<CompanionAuthContext> {
  const request = {
    headers: { get: (name: string) => (name.toLowerCase() === "authorization" ? `Bearer ${rawToken}` : null) },
  } as NextRequest;
  return requireCompanionAccessToken(request, requiredScope);
}
