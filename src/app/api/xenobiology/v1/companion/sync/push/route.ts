import { type NextRequest } from "next/server";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import { MAX_REQUEST_BYTES } from "@/lib/xenobiology/companion/constants";
import { companionError, companionJson } from "@/lib/xenobiology/companion/http";
import { requireCompanionAccessToken } from "@/lib/xenobiology/companion/require-access-token";
import { normalizePushMutations, pushCompanionSync } from "@/lib/xenobiology/companion/sync/push";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireCompanionAccessToken(request, "xenobiology:records:write");
    await rateLimitOrThrow({ key: `companion-sync-push:${auth.userId}`, limit: 60, windowSec: 60 });

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_REQUEST_BYTES) {
      throw new CompanionBridgeError("SYNC_PAYLOAD_TOO_LARGE", "Request body too large.", 413);
    }

    const body = JSON.parse(rawBody) as { mutations?: unknown };
    const mutations = normalizePushMutations(body.mutations);
    const payload = await pushCompanionSync({ auth, mutations });
    return companionJson(payload);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return companionJson({ error: "RATE_LIMITED", message: error.message }, 429);
    }
    return companionError(error);
  }
}
