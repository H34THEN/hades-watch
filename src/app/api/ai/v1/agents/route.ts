import { NextResponse } from "next/server";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { AGENTS, canUserAccessAgent } from "@/lib/ai/agents/registry";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const agents = AGENTS.filter((a) => a.enabled && canUserAccessAgent(user.roles, a)).map((a) => ({
    id: a.id,
    version: a.version,
    slug: a.slug,
    name: a.name,
    shortDescription: a.shortDescription,
    preferredModelClass: a.preferredModelClass,
    capabilities: a.capabilities,
    outputMode: a.outputMode,
    defaultTemplateIds: a.defaultTemplateIds ?? [],
  }));

  return NextResponse.json({ agents });
}
