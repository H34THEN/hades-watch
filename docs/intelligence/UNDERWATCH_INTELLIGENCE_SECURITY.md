# Underwatch Intelligence Security

- Browser cannot set provider URL or system prompt
- Model access enforced server-side (`src/lib/ai/models/access.ts`)
- Secret-field guard on chat requests
- Audit logs record metadata only — not conversation bodies
- Reliquary boundary preserved — no credential ingestion
- No tools, shell, DB writes, or autonomous agents in Phase 1A

Prompt injection cannot grant permissions. Authorization lives outside prompts.
