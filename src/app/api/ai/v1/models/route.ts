import { NextResponse } from "next/server";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { listAccessibleModels } from "@/lib/ai/models/access";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const models = listAccessibleModels(user.roles).map((m) => ({
    id: m.id,
    label: m.label,
    description: m.description,
    tier: m.tier,
    modelClass: m.modelClass,
    capabilities: m.capabilities,
    defaults: m.defaults,
  }));

  return NextResponse.json({ models });
}
