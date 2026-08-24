# Underwatch Intelligence Status

## Phase 1A — EID0LON scaffolding

| Area | Status |
|------|--------|
| AI domain + provider abstraction | **Complete** |
| Agent/skill/template registries | **Complete** |
| EID0LON UI `/arcane-tools/eidolon` | **Complete** |
| API `/api/ai/v1/*` | **Complete** |

## Phase 1B — Live Ollama gateway

| Area | Status |
|------|--------|
| Updated model catalog (Instruct default) | **Complete** |
| Ollama `/api/chat` streaming + buffered NDJSON parser | **Complete** |
| Application stream event contract | **Complete** |
| Generation queue (process-local FIFO) | **Complete** |
| First-token / queued / canceled UX | **Complete** |
| Model discovery reconciliation (`/api/tags`) | **Complete** |
| Normalized AI error codes | **Complete** |
| Admin diagnostics `/admin/intelligence` | **Complete** (read-only) |
| Live Ollama validation | **NOT RUN** (no tunnel in dev) |
| Conversation persistence | **Planned** |
| Application tool execution | **Planned (Phase 2)** |

Run tests:

- `npm run test:intelligence`
- `RUN_AI_LIVE_INTEGRATION=1 npm run test:intelligence:live` (opt-in, requires Ollama)

No Prisma migration in Phase 1A or Phase 1B.
