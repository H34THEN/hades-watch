import { NextResponse } from "next/server";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { synthesizeGeneration, parseGenerationRecipe } from "@/lib/xenobiology/generation";
import { randomRootSeed, normalizeTextSeed } from "@/lib/xenobiology/generation/random/seed";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";
import { GENERATOR_VERSION } from "@/lib/xenobiology/generation/constants";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    await rateLimitOrThrow({
      key: `xeno-generation:${user.id}`,
      limit: 120,
      windowSec: 60,
    });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    assertNoSecretStructuredKeys(body);
  } catch {
    return NextResponse.json({ error: "Request rejected." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const seedRaw = typeof input.seed === "string" && input.seed.trim() ? normalizeTextSeed(input.seed) : randomRootSeed();

  try {
    const recipe = parseGenerationRecipe({
      generatorVersion: GENERATOR_VERSION,
      seed: seedRaw,
      scienceMode: input.scienceMode ?? "speculative",
      target: input.target ?? "fauna",
      context: input.context,
      constraints: input.constraints,
      locks: input.locks,
      rerolls: input.rerolls,
      parentRecipeHash: input.parentRecipeHash ?? null,
      mutationIndex: input.mutationIndex ?? null,
      mutationStrength: input.mutationStrength,
    });

    const result = synthesizeGeneration(recipe);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Generation failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
