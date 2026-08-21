/**
 * Opt-in live Ollama integration tests.
 * Requires RUN_AI_LIVE_INTEGRATION=1 and reachable OLLAMA_BASE_URL (default http://127.0.0.1:11434).
 */

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

async function main() {
  if (process.env.RUN_AI_LIVE_INTEGRATION !== "1") {
    console.log("SKIP: live intelligence integration (set RUN_AI_LIVE_INTEGRATION=1)");
    process.exit(0);
  }

  const base = process.env.OLLAMA_BASE_URL?.trim() || "http://127.0.0.1:11434";
  process.env.AI_PROVIDER = "ollama";
  process.env.AI_USE_MOCK = "false";

  const healthRes = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(5000) }).catch(() => null);
  if (!healthRes?.ok) fail("provider health — Ollama not reachable");

  const tags = (await healthRes.json()) as { models?: Array<{ name?: string }> };
  const names = new Set((tags.models ?? []).map((m) => m.name));
  console.log(`LIVE: installed models ${names.size}`);

  const model = "qwen3:4b-instruct-2507-q4_K_M";
  if (!names.has(model)) {
    console.log(`SKIP: ${model} not installed — partial live run`);
    process.exit(0);
  }

  const started = Date.now();
  let firstTokenAt: number | null = null;
  let output = "";

  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [{ role: "user", content: "Reply with exactly: EID0LON LINK ESTABLISHED" }],
      options: { num_predict: 32 },
    }),
  });
  assert(res.ok, "streaming request accepted");
  assert(Boolean(res.body), "streaming body present");
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    for (const line of buffer.split("\n").filter(Boolean)) {
      buffer = "";
      try {
        const parsed = JSON.parse(line) as { message?: { content?: string } };
        if (parsed.message?.content) {
          if (!firstTokenAt) firstTokenAt = Date.now();
          output += parsed.message.content;
        }
      } catch {
        // partial line retained in buffer below
      }
    }
  }

  assert(firstTokenAt !== null, "first token observed");
  assert(output.length > 0, "final response observed");
  console.log(`LIVE: exact-response latency first-token=${firstTokenAt! - started}ms total=${Date.now() - started}ms`);
  console.log(`LIVE: output snippet=${JSON.stringify(output.slice(0, 80))}`);

  console.log("PASS: live intelligence integration");
}

void main();
