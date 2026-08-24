# Underwatch Intelligence Operations

## Production layout

```text
/opt/hades-watch-next     — Next.js application (EID0LON)
/opt/underwatch-ai        — Ollama + Open WebUI (private)
```

Ollama: `127.0.0.1:11434` (server-only). One parallel generation, one loaded model typical.

## Deployment checklist (Phase 1B)

1. Confirm branch/commit and clean working tree.
2. No DB migration expected — skip backup unless unrelated migrations pending.
3. `npm ci --include=dev`
4. `npm run test:intelligence`
5. `npm run test:xenobiology`
6. `npm run lint`
7. `npm run build`
8. Set server env: `AI_PROVIDER=ollama`, `OLLAMA_BASE_URL=http://127.0.0.1:11434`, optional queue/timeout vars.
9. Restart `hades-watch-next`.
10. Verify `/api/ai/v1/capabilities`, EID0LON streaming, CPU/RAM, logs (no prompt leakage).

## Queue limitation

The generation queue is **in-memory and process-local**. Acceptable for the current single systemd Next.js worker. Not distributed — do not assume cross-worker coordination.

## Operational observations (VPS)

- **Qwen3 4B Instruct 2507** — intended default; non-thinking; tool-capable at model layer.
- **Qwen3 4B (original)** — reasoning/thinking increases latency and token use on CPU.
- **Neural Daredevil 8B** — creative prose; slower; native tool calling not relied upon; ~2.7 tok/s observed in one test.

## Open WebUI operator access

```text
local browser → SSH localhost tunnel → VPS 127.0.0.1:3001 → Open WebUI
```

Not exposed publicly. Not integrated with Hades Watch auth.
