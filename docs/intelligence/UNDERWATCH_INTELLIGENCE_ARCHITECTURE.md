# Underwatch Intelligence Architecture

Underwatch Intelligence is Hades Watch's first-party AI platform layer.

## Boundaries

```text
Browser → Hades Watch server (/api/ai/v1) → AI Gateway → Provider → Ollama (server-local)
```

The browser never contacts Ollama directly.

## Composition

- **Models** — logical descriptors + provider mapping (`src/lib/ai/models/`)
- **Agents** — task personas composing skills (`src/lib/ai/agents/`)
- **Skills** — reusable instruction modules (`src/lib/ai/skills/`)
- **Templates** — variable prompt forms (`src/lib/ai/templates/`)
- **Prompt assembly** — server-only (`src/lib/ai/prompt/assemble-prompt.ts`)
- **Providers** — Ollama + mock (`src/lib/ai/providers/`)
- **Generation queue** — process-local FIFO (`src/lib/ai/queue/`)
- **Streaming** — buffered NDJSON parser + application events (`src/lib/ai/stream/`)

## Member UI

Arcane Tool: **EID0LON** at `/arcane-tools/eidolon`

Open WebUI is an operator laboratory only — not the product interface.

## Xenobiology

Deterministic Synthesis Engine output remains authoritative. The Xenobiologist agent enriches prose only.
