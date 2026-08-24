import { NextResponse } from "next/server";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { listToolsForAgent } from "@/lib/ai/tools/registry";
import { getSafeGeneratorOptions } from "@/lib/xenobiology/intelligence/generator-options";
import { GENERATION_INTENT_SCHEMA } from "@/lib/xenobiology/intelligence/generation-intent";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const agentId = "underwatch.xenobiologist.v2";
  const tools = listToolsForAgent(agentId).map((t) => ({
    id: t.id,
    version: t.version,
    description: t.description,
    mutating: t.mutating,
  }));

  return NextResponse.json({
    agentId,
    generationIntentSchema: GENERATION_INTENT_SCHEMA,
    tools,
    generatorOptions: getSafeGeneratorOptions(),
    workflows: ["synthesize", "enrich", "explain", "refine-art", "evolve"],
  });
}
