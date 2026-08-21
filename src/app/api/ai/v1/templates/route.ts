import { NextResponse } from "next/server";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { TEMPLATES } from "@/lib/ai/templates/registry";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const templates = TEMPLATES.filter((t) => t.enabled).map((t) => ({
    id: t.id,
    version: t.version,
    slug: t.slug,
    name: t.name,
    description: t.description,
    category: t.category,
    tags: t.tags,
    compatibleAgentIds: t.compatibleAgentIds ?? [],
    variables: t.variables,
    source: t.source,
  }));

  return NextResponse.json({ templates });
}
