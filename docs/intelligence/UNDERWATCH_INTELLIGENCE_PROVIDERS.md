# Underwatch Intelligence Providers

Server-only configuration:

| Variable | Purpose |
|----------|---------|
| `AI_PROVIDER` | `ollama` or `mock` |
| `AI_USE_MOCK` | `true` forces mock in development |
| `OLLAMA_BASE_URL` | Server-local Ollama base (default `http://127.0.0.1:11434`) |

Never use `NEXT_PUBLIC_*` for provider URLs or credentials.

## Ollama models (initial roster)

- `qwen3:4b` — default/structured
- `closex/neuraldaredevil-8b-abliterated:latest` — creative (Owner/Admin)

Future: `openai_compatible`, `openai`, `anthropic` type slots exist but are not implemented.
