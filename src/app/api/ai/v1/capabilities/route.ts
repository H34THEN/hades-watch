import { NextResponse } from "next/server";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { INTELLIGENCE_CAPABILITIES } from "@/lib/ai/constants";
import { getAIProvider, isMockProviderActive } from "@/lib/ai/providers/factory";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  const provider = getAIProvider();
  const health = await provider.health();

  return NextResponse.json({
    capabilities: INTELLIGENCE_CAPABILITIES,
    provider: {
      id: provider.id,
      health: health.status,
      detail: health.detail,
      mock: isMockProviderActive(),
    },
    features: {
      streaming: INTELLIGENCE_CAPABILITIES.streaming,
      thinking: true,
    },
    authenticated: Boolean(user && isApprovedUser(user)),
  });
}
