import { NextResponse } from "next/server";
import { getApprovedUserForAction } from "@/lib/auth/session";
import { xenobiologyErrorResponse } from "@/lib/xenobiology/api-response";
import { getNamingContextForRegistry, getPublicNameHistory } from "@/lib/xenobiology/naming/queries";
import { submitNamingProposal } from "@/lib/xenobiology/naming/submit-proposal";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ registryEntryId: string }> },
) {
  const { registryEntryId } = await context.params;
  const auth = await getApprovedUserForAction();
  const viewerId = "error" in auth ? undefined : auth.id;
  const naming = await getNamingContextForRegistry(registryEntryId, viewerId);
  if (!naming) {
    return NextResponse.json({ error: { code: "REJECTED_PAYLOAD", message: "Not found." } }, { status: 404 });
  }

  const history = await getPublicNameHistory(registryEntryId);
  return NextResponse.json({
    canonical: naming.canonical,
    nameHistory: history,
    eligible: naming.eligible,
    pendingReview: naming.pendingProposal !== null,
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ registryEntryId: string }> },
) {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: auth.error } }, { status: 401 });
  }

  const { registryEntryId } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: { code: "REJECTED_PAYLOAD", message: "Invalid JSON." } }, { status: 400 });
  }

  try {
    const result = await submitNamingProposal({
      userId: auth.id,
      registryEntryId,
      proposal: body,
    });
    return NextResponse.json({
      proposalId: result.proposal.id,
      status: "pending",
      collisionWarnings: result.collisions,
    });
  } catch (error) {
    return xenobiologyErrorResponse(error);
  }
}
