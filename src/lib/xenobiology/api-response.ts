import { NextResponse } from "next/server";
import { isXenobiologyServiceError } from "@/lib/xenobiology/errors";
import type { XenobiologyErrorCode } from "@/lib/xenobiology/errors";

export function xenobiologyErrorResponse(error: unknown) {
  if (isXenobiologyServiceError(error)) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
        },
      },
      { status: error.status },
    );
  }
  return NextResponse.json(
    {
      error: {
        code: "REJECTED_PAYLOAD" satisfies XenobiologyErrorCode,
        message: "Request could not be processed.",
      },
    },
    { status: 500 },
  );
}
