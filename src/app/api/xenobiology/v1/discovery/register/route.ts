import { NextResponse } from "next/server";
import { getApprovedUserForAction } from "@/lib/auth/session";
import { xenobiologyErrorResponse } from "@/lib/xenobiology/api-response";
import { registerDiscovery } from "@/lib/xenobiology/discovery/register-discovery";

export const dynamic = "force-dynamic";

type RegisterBody = {
  recordId?: string;
  idempotencyKey?: string;
  fullFingerprint?: string;
  publication?: {
    publicTitle?: string;
    publicSummary?: string;
    publicFieldNote?: string;
    publicationConsent?: boolean;
    attributionConsent?: boolean;
  };
};

export async function POST(request: Request) {
  const auth = await getApprovedUserForAction();
  if ("error" in auth) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: auth.error } }, { status: 401 });
  }

  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return NextResponse.json(
      { error: { code: "REJECTED_PAYLOAD", message: "Invalid JSON body." } },
      { status: 400 },
    );
  }

  try {
    const result = await registerDiscovery({
      userId: auth.id,
      recordId: String(body.recordId ?? ""),
      idempotencyKey: String(body.idempotencyKey ?? request.headers.get("idempotency-key") ?? ""),
      fullFingerprint: String(body.fullFingerprint ?? "").toLowerCase(),
      publication: {
        publicTitle: String(body.publication?.publicTitle ?? ""),
        publicSummary: body.publication?.publicSummary,
        publicFieldNote: body.publication?.publicFieldNote,
        publicationConsent: body.publication?.publicationConsent ? true : (false as never),
        attributionConsent: body.publication?.attributionConsent ? true : (false as never),
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return xenobiologyErrorResponse(error);
  }
}
