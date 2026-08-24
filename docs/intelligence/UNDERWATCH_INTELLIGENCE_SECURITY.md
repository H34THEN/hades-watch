# Underwatch Intelligence Security

- Browser cannot set provider URL or system prompt
- Model access enforced server-side (`src/lib/ai/models/access.ts`) — `AI_MODEL_NOT_ALLOWED`
- Secret-field guard on chat requests
- Audit logs record metadata only — not conversation bodies, system prompts, or template variables
- Reliquary boundary preserved — no credential ingestion
- **Application tools remain disabled** (`INTELLIGENCE_CAPABILITIES.tools = false`) even when model capability reports `tools: true`
- Neural Daredevil: model capability `tools: false` — not advertised as tool-capable
- Generation queue caps abuse (`AI_QUEUE_FULL`) separate from rate limits
- Normalized provider errors — raw Ollama/container messages not exposed to clients

Prompt injection cannot grant permissions. Authorization lives outside prompts.

Xenobiology: the LLM enrichment layer cannot automatically alter identity, fingerprint, discovery attribution, canonical naming state, or deterministic generation recipe.
