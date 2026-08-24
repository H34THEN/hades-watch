import { NextResponse } from "next/server";
import { companionErrorResponse, CompanionBridgeError } from "@/lib/xenobiology/companion/errors";

export function companionJson<T>(payload: T, status = 200) {
  return NextResponse.json(payload, { status });
}

export function companionError(error: unknown) {
  if (error instanceof CompanionBridgeError) {
    return NextResponse.json(companionErrorResponse(error), { status: error.status });
  }
  console.error("[companion]", error instanceof Error ? error.message : error);
  return NextResponse.json(
    { error: "COMPANION_ACCESS_TOKEN_INVALID", message: "Companion request failed." },
    { status: 500 },
  );
}
