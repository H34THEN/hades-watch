import { NextResponse, type NextRequest } from "next/server";
import { revokeCompanionSession } from "@/lib/xenobiology/companion/auth";
import { hashOpaqueToken } from "@/lib/xenobiology/companion/crypto";
import { companionError, companionJson } from "@/lib/xenobiology/companion/http";
import { requireCompanionAccessToken } from "@/lib/xenobiology/companion/require-access-token";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireCompanionAccessToken(request);
    let body: Record<string, unknown> = {};
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      body = {};
    }

    const tokenTypeHint = String(body.token_type_hint ?? "access_token");
    const token = String(body.token ?? "");

    if (tokenTypeHint === "refresh_token" && token) {
      const refresh = await prisma.xenobiologyCompanionRefreshToken.findUnique({
        where: { tokenHash: hashOpaqueToken(token) },
      });
      if (refresh?.sessionId === auth.sessionId) {
        await revokeCompanionSession(auth.sessionId, "self_revoked");
        return companionJson({ revoked: true });
      }
    }

    await revokeCompanionSession(auth.sessionId, "self_revoked");
    return companionJson({ revoked: true });
  } catch (error) {
    return companionError(error);
  }
}
