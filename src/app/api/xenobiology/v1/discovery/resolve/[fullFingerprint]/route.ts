import { NextResponse } from "next/server";
import { resolvePublicRegistry } from "@/lib/xenobiology/compendium/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ fullFingerprint: string }> },
) {
  const { fullFingerprint } = await context.params;
  const resolved = await resolvePublicRegistry(fullFingerprint.toLowerCase());
  if (!resolved) {
    return NextResponse.json(
      { error: { code: "INVALID_FINGERPRINT", message: "Registry entry not found." } },
      { status: 404 },
    );
  }
  return NextResponse.json({ registryEntry: resolved });
}
