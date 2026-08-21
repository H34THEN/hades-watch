# Underwatch Intelligence Streaming

Application-level NDJSON events (never raw Ollama JSON to browsers):

| Event | Purpose |
|-------|---------|
| `meta` | Agent/model/provider metadata |
| `queued` | FIFO queue position |
| `started` | Provider accepted generation |
| `thinking` | Reasoning active (status only, no chain-of-thought body) |
| `token` | Assistant content chunk |
| `metrics` | Token counts, timing |
| `complete` | Successful end |
| `error` | Normalized `{ code, message }` |
| `canceled` | User or abort cleanup |

## Parser architecture

```text
Ollama /api/chat NDJSON
  → NdjsonLineBuffer (split-chunk safe)
  → OllamaStreamParser
  → encodeStreamEvent
  → /api/ai/v1/chat stream
  → EID0LON UI
```

Malformed provider lines fail safely inside the provider layer. Cancellation propagates: browser `AbortController` → API `request.signal` → provider fetch.

## First-token UX

Between `started` and the first `token`, EID0LON shows **SYNTHETIC CORE INITIALIZING** / “Waiting for first model token…”. This covers cold model load without claiming exact Ollama internals.

## Timeouts

- Health/tags: short (≈2–5s configurable via `AI_HEALTH_TIMEOUT_MS`)
- Generation: long (default 10 minutes via `AI_GENERATION_TIMEOUT_MS`)

Ordinary chat uses streaming by default.
