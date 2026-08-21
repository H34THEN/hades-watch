import { NextResponse } from "next/server";
import { writeAuditLog } from "@/lib/audit";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { runChatGeneration, runChatStream } from "@/lib/ai/chat/run-chat";
import { parseChatRequest } from "@/lib/ai/chat/validate-request";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import { assertNoSecretStructuredKeys } from "@/lib/xenobiology/secret-guard";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !isApprovedUser(user)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    await rateLimitOrThrow({ key: `ai-chat:${user.id}`, limit: 30, windowSec: 60 });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    assertNoSecretStructuredKeys(body);
    const parsed = parseChatRequest(body);

    if (parsed.options?.stream) {
      const stream = await runChatStream({
        userRoles: user.roles,
        body: parsed,
        signal: request.signal,
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "application/x-ndjson; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    }

    const started = Date.now();
    const result = await runChatGeneration({
      userRoles: user.roles,
      body: parsed,
      signal: request.signal,
    });

    await writeAuditLog({
      action: "ai.generation.completed",
      actorId: user.id,
      metadata: {
        agentId: result.meta.agentId,
        agentVersion: result.meta.agentVersion,
        modelId: result.meta.modelId,
        providerId: result.meta.providerId,
        templateId: result.meta.templateId,
        templateVersion: result.meta.templateVersion,
        mock: result.meta.mock,
        latencyMs: Date.now() - started,
        success: true,
      },
    });

    return NextResponse.json({
      message: { role: "assistant", content: result.response.content },
      meta: result.meta,
    });
  } catch (error) {
    await writeAuditLog({
      action: "ai.generation.failed",
      actorId: user.id,
      metadata: {
        success: false,
        error: error instanceof Error ? error.message.slice(0, 120) : "unknown",
      },
    }).catch(() => undefined);

    const message = error instanceof Error ? error.message : "Generation failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
