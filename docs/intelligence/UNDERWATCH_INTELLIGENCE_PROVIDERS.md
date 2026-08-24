# Underwatch Intelligence Providers

Server-only configuration:

| Variable | Purpose |
|----------|---------|
| `AI_PROVIDER` | `ollama` or `mock` |
| `AI_USE_MOCK` | `true` forces mock in development |
| `OLLAMA_BASE_URL` | Server-local Ollama base (default `http://127.0.0.1:11434`) |
| `AI_GENERATION_TIMEOUT_MS` | Generation fetch timeout (default 600000) |
| `AI_HEALTH_TIMEOUT_MS` | Health/tags timeout (default 4000) |
| `AI_MAX_CONCURRENT_GENERATIONS` | App-level active cap (default 1) |
| `AI_MAX_QUEUED_GENERATIONS` | App-level FIFO queue cap (default 8) |

Never use `NEXT_PUBLIC_*` for provider URLs or credentials.

## Open WebUI boundary

Open WebUI runs privately on the VPS (`127.0.0.1:3001`) as an **operator model laboratory**.

- Hades Watch has **zero** runtime dependency on Open WebUI.
- No iframe, shared auth, sessions, or secrets from Open WebUI belong in Hades Watch.
- **EID0LON** is the member-facing Underwatch Intelligence product.

## Ollama models (Phase 1B roster)

| Logical ID | Provider model | Role |
|------------|----------------|------|
| `qwen3-4b-instruct-2507` | `qwen3:4b-instruct-2507-q4_K_M` | Default / fast / structured |
| `qwen3-4b-reasoning` | `qwen3:4b` | Reasoning (Owner/Admin, Deep Reasoning toggle) |
| `neural-daredevil-8b` | `closex/neuraldaredevil-8b-abliterated:latest` | Creative (Owner/Admin, tools=false) |

Model capability `tools: true` on Qwen Instruct means the **model** can call tools. Global Hades Watch capability remains `tools: false` until Phase 2 permissioned contracts.

## SSH tunnel development

Optional local development against VPS Ollama:

```text
ssh -L 11434:127.0.0.1:11434 user@your-vps
OLLAMA_BASE_URL=http://127.0.0.1:11434
```

This does not install Ollama locally.

Future provider slots (`openai_compatible`, etc.) remain unimplemented.
