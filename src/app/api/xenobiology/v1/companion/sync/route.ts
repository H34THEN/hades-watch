import { type NextRequest } from "next/server";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import { companionError, companionJson } from "@/lib/xenobiology/companion/http";
import { requireCompanionAccessToken } from "@/lib/xenobiology/companion/require-access-token";
import { pullCompanionSync } from "@/lib/xenobiology/companion/sync/pull";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireCompanionAccessToken(request, "xenobiology:records:read");
    await rateLimitOrThrow({ key: `companion-sync-pull:${auth.userId}`, limit: 120, windowSec: 60 });
    const cursor = request.nextUrl.searchParams.get("cursor");
    const limit = Number(request.nextUrl.searchParams.get("limit") ?? "100");
    const payload = await pullCompanionSync({ auth, cursor, limit });
    return companionJson(payload);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return companionJson({ error: "RATE_LIMITED", message: error.message }, 429);
    }
    return companionError(error);
  }
}
