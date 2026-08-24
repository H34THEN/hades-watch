import { NextResponse } from "next/server";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { listAccessibleModels } from "@/lib/ai/models/access";
import { reconcileAllModels } from "@/lib/ai/models/discovery";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const runtime = await reconcileAllModels();
  const models = listAccessibleModels(user.roles).map((m) => {
    const state = runtime.get(m.id);
    return {
      id: m.id,
      label: m.label,
      description: m.description,
      tier: m.tier,
      modelClass: m.modelClass,
      capabilities: m.capabilities,
      defaults: m.defaults,
      installed: state?.installed ?? false,
      available: state?.available ?? false,
      providerReachable: state?.providerReachable ?? false,
    };
  });

  return NextResponse.json({ models });
}
