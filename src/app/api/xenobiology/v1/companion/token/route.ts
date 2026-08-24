import { NextResponse, type NextRequest } from "next/server";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import {
  exchangeAuthorizationCode,
  refreshCompanionTokens,
} from "@/lib/xenobiology/companion/auth";
import { companionError, companionJson } from "@/lib/xenobiology/companion/http";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";

export const dynamic = "force-dynamic";

async function parseBody(request: NextRequest): Promise<Record<string, unknown>> {
  try {
    return (await request.json()) as Record<string, unknown>;
  } catch {
    throw new CompanionBridgeError("COMPANION_AUTH_CODE_INVALID", "Invalid JSON body.", 400);
  }
}

export async function POST(request: NextRequest) {
  try {
    await rateLimitOrThrow({ key: "companion-token", limit: 60, windowSec: 60 });
    const body = await parseBody(request);
    const grantType = String(body.grant_type ?? "");

    if (grantType === "authorization_code") {
      const payload = await exchangeAuthorizationCode({
        code: String(body.code ?? ""),
        codeVerifier: String(body.code_verifier ?? ""),
        clientId: String(body.client_id ?? ""),
        redirectUri: String(body.redirect_uri ?? ""),
      });
      return companionJson(payload);
    }

    if (grantType === "refresh_token") {
      const payload = await refreshCompanionTokens(String(body.refresh_token ?? ""));
      return companionJson(payload);
    }

    throw new CompanionBridgeError("COMPANION_AUTH_CODE_INVALID", "Unsupported grant type.", 400);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return companionJson({ error: "RATE_LIMITED", message: error.message }, 429);
    }
    return companionError(error);
  }
}
