import { NdjsonLineBuffer } from "../src/lib/ai/stream/ndjson-line-buffer";
import { OllamaStreamParser, parseOllamaChatLine } from "../src/lib/ai/providers/ollama-stream-parser";

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

// One JSON event per chunk
{
  const parser = new OllamaStreamParser();
  const events = parser.feedBytes('{"message":{"content":"hi"},"done":false}\n');
  assert(events.some((e) => e.kind === "token" && e.content === "hi"), "single line token");
}

// Multiple JSON events in one chunk
{
  const parser = new OllamaStreamParser();
  const events = parser.feedBytes(
    '{"message":{"content":"a"},"done":false}\n{"message":{"content":"b"},"done":false}\n',
  );
  const tokens = events.filter((e) => e.kind === "token");
  assert(tokens.length === 2, "multiple lines in one chunk");
}

// One JSON event split across chunks
{
  const parser = new OllamaStreamParser();
  const part1 = '{"message":{"cont';
  const part2 = 'ent":"split"},"done":false}\n';
  assert(parser.feedBytes(part1).length === 0, "partial chunk yields no complete lines");
  const events = parser.feedBytes(part2);
  assert(events.some((e) => e.kind === "token" && e.content === "split"), "split chunk reassembled");
}

// Final partial line — complete JSON without trailing newline
{
  const parser = new OllamaStreamParser();
  parser.feedBytes('{"message":{"content":"tail"},"done":false}');
  const flushed = parser.flush();
  assert(flushed.some((e) => e.kind === "token"), "flush handles trailing complete line");
}

// Malformed line
try {
  parseOllamaChatLine("{not-json");
  fail("malformed line should throw");
} catch {
  // expected
}

// NdjsonLineBuffer independent tests
{
  const buf = new NdjsonLineBuffer();
  assert(buf.feed("line1\nline2\n").length === 2, "buffer emits two lines");
  assert(buf.feed("part").length === 0, "incomplete line buffered");
  assert(buf.feed("ial\n").length === 1, "completed split line");
}

console.log("PASS: intelligence stream parser");
