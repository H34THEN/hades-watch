import { NextResponse } from "next/server";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { parseGenerationRecipe, hashGenerationRecipe } from "@/lib/xenobiology/generation";
import { GENERATOR_VERSION } from "@/lib/xenobiology/generation/constants";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    assertNoSecretStructuredKeys(body);
    const recipe = parseGenerationRecipe({ ...(body as object), generatorVersion: GENERATOR_VERSION });
    const recipeHash = hashGenerationRecipe(recipe);
    return NextResponse.json({ valid: true, recipeHash, recipe });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid recipe.";
    return NextResponse.json({ valid: false, error: message }, { status: 400 });
  }
}
