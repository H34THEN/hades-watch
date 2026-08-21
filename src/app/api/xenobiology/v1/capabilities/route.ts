import { NextResponse } from "next/server";
import { getPublicCapabilitiesPayload } from "@/lib/xenobiology/capabilities";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getPublicCapabilitiesPayload(), {
    headers: {
      "Cache-Control": "public, max-age=60",
    },
  });
}
