import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import { runXenobiologyWorkflowStream } from "@/lib/xenobiology/intelligence/workflow";
import { generationIntentBodySchema } from "@/lib/xenobiology/intelligence/generation-intent";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";

export const dynamic = "force-dynamic";
export const maxDuration = 600;

const workflowSchema = z.object({
  action: z.enum(["interpret", "generate", "explain", "enrich"]),
  modelId: z.string().optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() }))
    .optional(),
  workflow: z.object({
    mode: z.enum(["synthesize", "enrich", "explain", "refine-art", "evolve"]),
    pendingIntent: generationIntentBodySchema.optional(),
    currentResult: z.record(z.string(), z.unknown()).optional(),
    selectedRecordId: z.string().uuid().optional(),
    publicFingerprint: z.string().optional(),
  }),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    await rateLimitOrThrow({ key: `xeno-ai-workflow:${user.id}`, limit: 40, windowSec: 60 });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
    assertNoSecretStructuredKeys(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = workflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid workflow." }, { status: 400 });
  }

  const stream = runXenobiologyWorkflowStream({
    action: parsed.data.action,
    userRoles: user.roles,
    userId: user.id,
    messages: parsed.data.messages ?? [],
    workflow: {
      ...parsed.data.workflow,
      currentResult: parsed.data.workflow.currentResult as never,
    },
    modelId: parsed.data.modelId,
    signal: request.signal,
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
