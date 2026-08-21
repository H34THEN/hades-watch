import { type NextRequest } from "next/server";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import { verifyCompanionGeneration } from "@/lib/xenobiology/companion/generation-verify";
import { companionError, companionJson } from "@/lib/xenobiology/companion/http";
import { requireCompanionAccessToken } from "@/lib/xenobiology/companion/require-access-token";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    await requireCompanionAccessToken(request, "xenobiology:generation:verify");
    await rateLimitOrThrow({ key: "companion-generation-verify", limit: 120, windowSec: 60 });
    const body = (await request.json()) as {
      generatorVersion?: string;
      recipe?: unknown;
      clientRecipeHash?: string;
    };
    const payload = await verifyCompanionGeneration({
      generatorVersion: String(body.generatorVersion ?? ""),
      recipe: body.recipe,
      clientRecipeHash: body.clientRecipeHash,
    });
    return companionJson(payload);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return companionJson({ error: "RATE_LIMITED", message: error.message }, 429);
    }
    return companionError(error);
  }
}
