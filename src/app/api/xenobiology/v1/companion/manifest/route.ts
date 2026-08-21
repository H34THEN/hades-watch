import { NextResponse } from "next/server";
import { getCompanionManifest } from "@/lib/xenobiology/companion/manifest";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getCompanionManifest(), {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
