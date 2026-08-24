import { NextResponse } from "next/server";
import { getPublicCompendiumRecords } from "@/lib/xenobiology/compendium/queries";
import type { XenobiologyEntityType } from "@/lib/xenobiology/types";

export const dynamic = "force-dynamic";

const ENTITY_TYPES = new Set([
  "fauna",
  "flora",
  "biome",
  "planet",
  "ecosystem",
  "clade",
]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const entityTypeParam = url.searchParams.get("entityType");
  const cursor = url.searchParams.get("cursor") ?? undefined;
  const limit = Number(url.searchParams.get("limit") ?? "24");

  if (entityTypeParam && !ENTITY_TYPES.has(entityTypeParam)) {
    return NextResponse.json(
      { error: { code: "REJECTED_PAYLOAD", message: "Invalid entityType filter." } },
      { status: 400 },
    );
  }

  const result = await getPublicCompendiumRecords({
    entityType: entityTypeParam as XenobiologyEntityType | undefined,
    cursor,
    limit: Number.isFinite(limit) ? limit : 24,
  });

  return NextResponse.json(result);
}
